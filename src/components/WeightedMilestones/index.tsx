import { useMemo, useRef, useEffect, useState } from "react";
import {
    Progress, Tooltip, Typography, Tag, Space, theme, Table, Button
} from "antd";
import type { TableColumnsType } from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import type { Milestone } from "../../data/milestones";

type Row = {
    key: string;
    title: string;
    status: "Entregue" | "Pendente";
    percentNorm: number;
    deliveredAt?: string;
    dueDate?: string;
};

type Props = {
    items: Milestone[];
    pxPerPercent?: number;
    showDetails?: boolean;
    autoFocusPending?: boolean;
};

const { Text } = Typography;

export default function WeightedMilestones({
    items,
    pxPerPercent = 14,
    showDetails = true,
    autoFocusPending = false,
}: Props) {
    const { token } = theme.useToken();
    const scrollRef = useRef<HTMLDivElement | null>(null);

    const { segments, totalDelivered, sumOriginal, trackWidth, dataForTable } = useMemo(() => {
        const sum = items.reduce((a, m) => a + (m.percent || 0), 0) || 1;
        const scale = 100 / sum;
        let acc = 0;
        const segs = items.map((m) => {
            const widthPct = Math.max(0, (m.percent || 0) * scale);
            const startPct = acc;
            acc += widthPct;
            return { ...m, widthPct, startPct };
        });
        const totalDelivered = Number(
            segs.filter(s => s.delivered).reduce((a, s) => a + s.widthPct, 0).toFixed(1)
        );
        const dataForTable: Row[] = segs.map(s => ({
            key: s.id,
            title: s.title,
            status: s.delivered ? "Entregue" : "Pendente",
            percentNorm: s.widthPct,
            deliveredAt: s.deliveredAt,
            dueDate: s.dueDate,
        }));
        return {
            segments: segs,
            totalDelivered,
            sumOriginal: sum,
            trackWidth: 100 * pxPerPercent,
            dataForTable,
        };
    }, [items, pxPerPercent]);

    const railH = 14;

    const [canLeft, setCanLeft] = useState(false);
    const [canRight, setCanRight] = useState(false);

    const updateArrows = () => {
        const el = scrollRef.current;
        if (!el) return;
        const max = el.scrollWidth - el.clientWidth - 1;
        setCanLeft(el.scrollLeft > 0);
        setCanRight(el.scrollLeft < max);
    };

    const centerSegment = (idx: number) => {
        const el = scrollRef.current;
        if (!el) return;
        const s = segments[idx];
        if (!s) return;
        const centerPx = ((s.startPct + s.widthPct / 2) / 100) * trackWidth;
        const left = Math.max(0, centerPx - el.clientWidth / 2);
        el.scrollTo({ left, behavior: "smooth" });
    };

    const stepTo = (dir: "left" | "right") => {
        const el = scrollRef.current;
        if (!el) return;
        const currentCenter = el.scrollLeft + el.clientWidth / 2;
        const centers = segments.map(s => ((s.startPct + s.widthPct / 2) / 100) * trackWidth);
        let nearest = 0;
        let best = Infinity;
        centers.forEach((c, i) => {
            const d = Math.abs(c - currentCenter);
            if (d < best) { best = d; nearest = i; }
        });
        const target = dir === "left" ? Math.max(0, nearest - 1) : Math.min(segments.length - 1, nearest + 1);
        centerSegment(target);
    };

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        if (autoFocusPending) {
            const idx = segments.findIndex(s => !s.delivered);
            if (idx >= 0) {
                setTimeout(() => centerSegment(idx), 60);
                return;
            }
        }
        el.scrollTo({ left: 0, behavior: "auto" });
        updateArrows();
    }, [autoFocusPending, segments, trackWidth]);

    useEffect(() => {
        updateArrows();
        const el = scrollRef.current;
        if (!el) return;
        const onScroll = () => updateArrows();
        const onResize = () => updateArrows();
        el.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize, { passive: true });
        return () => {
            el.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onResize);
        };
    }, []);

    const columns: TableColumnsType<Row> = [
        {
            title: "Marco",
            dataIndex: "title",
            key: "title",
            render: (text, row) => (
                <Space>
                    <Tag color={row.status === "Entregue" ? "green" : "gold"}>{row.status}</Tag>
                    <Text strong>{text}</Text>
                </Space>
            ),
        },
        {
            title: "Peso (%)",
            dataIndex: "percentNorm",
            key: "percentNorm",
            width: 120,
            align: "right",
            render: (v: number) => <Tag>{v.toFixed(1)}%</Tag>,
        },
        {
            title: "Datas",
            key: "dates",
            width: 260,
            render: (_, row) =>
                row.status === "Entregue" ? (
                    <Text type="secondary">Entregue: {row.deliveredAt ?? "-"}</Text>
                ) : (
                    <Text type="secondary">Prev.: {row.dueDate ?? "-"}</Text>
                ),
        },
    ];

    return (
        <div style={{ padding: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 12 }}>
                <Space>
                    <Text strong>Entrega total</Text>
                    {Math.abs(sumOriginal - 100) > 0.01 && <Tag color="gold">Normalizado</Tag>}
                </Space>
                <Progress percent={totalDelivered} status={totalDelivered >= 100 ? "success" : "active"} style={{ minWidth: 260 }} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "40px 1fr 40px", alignItems: "center", gap: 8, marginTop: 10 }}>
                <Button
                    aria-label="Anterior"
                    shape="circle"
                    icon={<LeftOutlined />}
                    disabled={!canLeft}
                    onClick={() => stepTo("left")}
                />
                <div
                    ref={scrollRef}
                    className="no-scrollbar"
                    style={{ position: "relative", overflowX: "auto", overflowY: "hidden", paddingBottom: 16 }}
                    tabIndex={0}
                    onKeyDown={(e) => {
                        if (e.key === "ArrowLeft") stepTo("left");
                        if (e.key === "ArrowRight") stepTo("right");
                    }}
                >
                    <div style={{ position: "relative", width: trackWidth, padding: "16px 8px 56px", marginTop: "8px" }}>
                        <div
                            style={{
                                height: railH,
                                borderRadius: 999,
                                background: token.colorFillSecondary,
                                position: "relative",
                                overflow: "hidden",
                            }}
                        >
                            {segments.map((s) => (
                                <div
                                    key={`seg-${s.id}`}
                                    style={{
                                        position: "absolute",
                                        left: `${s.startPct}%`,
                                        width: `${s.widthPct}%`,
                                        top: 0,
                                        bottom: 0,
                                        background: s.delivered ? token.colorSuccess : token.colorBorderSecondary,
                                    }}
                                />
                            ))}
                        </div>

                        {segments.map((s, idx) => {
                            const centerPx = ((s.startPct + s.widthPct / 2) / 100) * trackWidth;
                            return (
                                <Tooltip
                                    key={`pin-${s.id}`}
                                    title={
                                        <Space direction="vertical" size={0}>
                                            <Text strong>{s.title}</Text>
                                            <Text type="secondary">{s.widthPct.toFixed(1)}%</Text>
                                            <Text type={s.delivered ? "success" : "warning"}>
                                                {s.delivered
                                                    ? `Entregue${s.deliveredAt ? ` em ${s.deliveredAt}` : ""}`
                                                    : `Pendente${s.dueDate ? ` • Prev. ${s.dueDate}` : ""}`}
                                            </Text>
                                        </Space>
                                    }
                                >
                                    <div
                                        onClick={() => centerSegment(idx)}
                                        style={{
                                            position: "absolute",
                                            left: centerPx,
                                            transform: "translateX(-50%)",
                                            top: -7,
                                            width: railH + 6,
                                            height: railH + 6,
                                            borderRadius: "50%",
                                            border: `2px solid ${s.delivered ? token.colorSuccess : token.colorBorder}`,
                                            background: token.colorBgLayout,
                                            boxShadow: "0 2px 8px rgba(0,0,0,.35)",
                                            cursor: "pointer",
                                        }}
                                    />
                                </Tooltip>
                            );
                        })}

                        <div
                            style={{
                                position: "absolute",
                                left: 8,
                                right: 8,
                                top: railH + 22,
                                display: "flex",
                                alignItems: "flex-start",
                                gap: 0,
                            }}
                        >
                            {segments.map((s, idx) => {
                                const segWidthPx = (s.widthPct / 100) * trackWidth;
                                return (
                                    <div
                                        key={`label-${s.id}`}
                                        style={{
                                            flex: "0 0 auto",
                                            width: segWidthPx,
                                            padding: "0 6px",
                                            textAlign: "center",
                                            whiteSpace: "nowrap",
                                            overflow: "visible",
                                            cursor: "pointer",
                                        }}
                                        onClick={() => centerSegment(idx)}
                                    >
                                        <Space size={6}>
                                            <Tag color={s.delivered ? "green" : "gold"}>
                                                {s.delivered ? "Entregue" : "Pendente"}
                                            </Tag>
                                            <Text>{s.title}</Text>
                                        </Space>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
                <Button
                    aria-label="Próximo"
                    shape="circle"
                    icon={<RightOutlined />}
                    disabled={!canRight}
                    onClick={() => stepTo("right")}
                />
            </div>

            {showDetails && (
                <Table
                    size="small"
                    style={{ marginTop: 12 }}
                    columns={columns}
                    dataSource={dataForTable}
                    pagination={false}
                    rowKey="key"
                />
            )}
        </div>
    );
}
