import {
    Layout, Row, Col, Card, Statistic, Segmented, DatePicker, theme
} from "antd";
import WeightedMilestones from "../../components/WeightedMilestones";
import { milestones } from "../../data/milestones";

const { Header, Sider, Content } = Layout;

export default function Dashboard() {
    const { token } = theme.useToken();

    return (
        <Layout style={{ minHeight: "100vh" }}>
            <Sider width={232} theme="dark" style={{ background: "#0f172a" }}>
                <div style={{ color: "#fff", padding: 20, fontWeight: 800, fontSize: 18 }}>
                    Gestão de Biomassa
                </div>
            </Sider>

            <Layout>
                <Header style={{ background: "transparent", padding: "12px 24px" }}>
                    <div className="page">
                        <div style={{ display: "flex", gap: 12, justifyContent: "space-between", alignItems: "center" }}>
                            <Segmented options={["Últimos 30d", "90d", "Total"]} defaultValue="Últimos 30d" />
                            <DatePicker.RangePicker />
                        </div>
                    </div>
                </Header>

                <Content style={{ padding: "0 24px 24px" }}>
                    <div className="page">
                        <Row gutter={[16, 16]}>
                            <Col xs={24} md={6}><Card><Statistic title="Propriedades Cadastradas" value={128} /></Card></Col>
                            <Col xs={24} md={6}><Card><Statistic title="Talhões Cadastrados" value={932} /></Card></Col>
                            <Col xs={24} md={6}><Card><Statistic title="Área mapeada (ha)" value={'3421,74'} precision={2}  groupSeparator="."/></Card></Col>
                            <Col xs={24} md={6}><Card><Statistic title="Área plantada (ha)" value={'1987,23'} precision={2} groupSeparator="."/></Card></Col>
                        </Row>

                        <Card
                            title="Andamento do Projeto"
                            style={{ marginTop: 16, background: token.colorBgContainer }}
                        >
                            <WeightedMilestones items={milestones} />
                        </Card>
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
}
