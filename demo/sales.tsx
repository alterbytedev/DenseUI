// Dashboard-3, a sales dashboard: a sidebar menu of sections, cards, charts and the order table. All data is made up.
import { useState } from "react";
import { Accordion, AccordionItem } from "../registry/alterbyte/accordion";
import { Alert } from "../registry/alterbyte/alert";
import { AppBody, Main, Sidebar } from "../registry/alterbyte/app-shell";
import { Avatar } from "../registry/alterbyte/avatar";
import { Badge } from "../registry/alterbyte/badge";
import { BarChartPanel } from "../registry/alterbyte/bar-chart";
import { Button } from "../registry/alterbyte/button";
import { Card } from "../registry/alterbyte/card";
import { Carousel } from "../registry/alterbyte/carousel";
import { DataTable } from "../registry/alterbyte/data-table";
import { Item, ItemList } from "../registry/alterbyte/item-list";
import { ObjectHeader } from "../registry/alterbyte/object-header";
import { Panel, PanelGrid } from "../registry/alterbyte/panel";
import { PieChart } from "../registry/alterbyte/pie-chart";
import { BarValue } from "../registry/alterbyte/meter";
import { HoverCard, Tooltip } from "../registry/alterbyte/popover";
import { Progress } from "../registry/alterbyte/progress";
import { Sparkline } from "../registry/alterbyte/sparkline";
import { TimeChartPanel } from "../registry/alterbyte/time-chart";
import { Toggle, ToggleGroup } from "../registry/alterbyte/toggle";
import { Orders } from "./orders";
import { Screen } from "./screen";

const DAYS = Array.from({ length: 90 }, (_, i) => new Date(2026, 9, 2 + i).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }));
const series = (base: number, swing: number, step: number) => DAYS.map((_, i) => Math.round(base + i * (base / 300) + swing * Math.sin(i / step) + (swing / 3) * Math.sin(i * 1.9)));
const REVENUE = series(420, 90, 4);
const ORDERS = series(130, 30, 5);
const RETURNS = series(12, 5, 3);
const sum = (all: number[]) => all.reduce((a, b) => a + b, 0);
const CUSTOMERS = [["Sinar Jaya", "Jakarta", 1840], ["Mitra Abadi", "Surabaya", 1420], ["Karya Utama", "Bandung", 1105], ["Nusantara Tekno", "Medan", 980], ["Bumi Lestari", "Jakarta", 720]] as const;
const PRODUCTS = [["Rack server 2U", 214], ["48-port switch", 180], ["Firewall appliance", 96], ["Access point", 88], ["NVMe drive 4 TB", 71]] as const;

function Overview() {
  const [days, setDays] = useState("30");
  const last = (all: number[]) => all.slice(-Number(days));
  // The same number of days just before, to compare with.
  const change = (all: number[]) => Math.round((sum(last(all)) / sum(all.length >= Number(days) * 2 ? all.slice(-Number(days) * 2, -Number(days)) : all.slice(0, Number(days))) - 1) * 100);
  const cards = [
    { title: "Revenue, million", all: REVENUE, value: sum(last(REVENUE)) },
    { title: "Orders", all: ORDERS, value: sum(last(ORDERS)) },
    { title: "Average order, thousand", all: REVENUE.map((r, i) => Math.round((r * 1000) / ORDERS[i]!)), value: Math.round((sum(last(REVENUE)) * 1000) / sum(last(ORDERS))) },
    { title: "Returns", bad: true, all: RETURNS, value: sum(last(RETURNS)) },
  ];
  return (
    <>
      <ObjectHeader title="Sales overview" facts={[{ label: "Updated", value: "30 Dec, 09:00" }]}>
        <ToggleGroup aria-label="Period" value={[days]} onValueChange={(next) => setDays((old) => next[0] ?? old)}><Toggle value="7">7 days</Toggle><Toggle value="30">30 days</Toggle><Toggle value="45">45 days</Toggle></ToggleGroup>
      </ObjectHeader>
      <Alert tone="warning" title="Stock of 48-port switches covers 6 days" actions={<Button>Order more</Button>} />
      <div className="sales-cards">
        {cards.map((c) => (
          <Card key={c.title} title={c.title}>
            <div className="sales-figure">
              <b>{c.value.toLocaleString("en-US")}</b>
              <Badge tone={change(c.all) >= 0 === !c.bad ? "ok" : "critical"}>{`${change(c.all) >= 0 ? "+" : ""}${change(c.all)}%`}</Badge>
              <Sparkline values={last(c.all)} />
            </div>
          </Card>
        ))}
      </div>
      <PanelGrid className="sales-grid">
        <TimeChartPanel span={8} title="Revenue" note="million per day" times={DAYS.slice(-Number(days))} series={[{ name: "Revenue", values: last(REVENUE) }]} />
        <BarChartPanel span={4} title="Orders by city" categories={["Jakarta", "Surabaya", "Bandung", "Medan"]} series={[{ name: "Online", values: [920, 610, 340, 280] }, { name: "Store", values: [410, 300, 190, 120] }]} />
        <Panel span={4} title="Targets" note="this quarter">
          <div className="sales-pad">
            <Progress label="Revenue" value={82} />
            <Progress label="New customers" value={64} />
            <Progress label="Renewals" value={91} />
            <PieChart donut label="Revenue by channel, million" items={[{ name: "Online", value: 27400 }, { name: "Store", value: 12750 }, { name: "Partner", value: 7085 }]} />
          </div>
        </Panel>
        <Panel span={5} title="Top customers" note="million">
          <ItemList aria-label="Top customers" className="ab-scroll">
            {CUSTOMERS.map(([name, city, total]) => (
              <Item key={name} media={<Avatar name={name} />} description={city} actions={<b>{total.toLocaleString("en-US")}</b>}
                title={<HoverCard trigger={<a className="sales-link" href="#dashboard-3/orders">{name}</a>}><b>{name}</b><span>Customer in {city} since 2021. Pays on time.</span></HoverCard>} />
            ))}
          </ItemList>
        </Panel>
        <Panel span={3} title="Best sellers" note="this month">
          <div className="sales-top">
            <Carousel label="Products">
              {PRODUCTS.slice(0, 3).map(([name, sold]) => <Card key={name} title={name} footer={<Tooltip text="Opens the orders list"><Button onClick={() => { location.hash = "dashboard-3/orders"; }}>See orders</Button></Tooltip>}>{`${sold} sold`}</Card>)}
            </Carousel>
          </div>
          <DataTable label="Units sold" rows={[...PRODUCTS]} rowId={([name]) => name} columns={[{ id: "name", header: "Product", value: ([name]) => name }, { id: "sold", header: "Sold", value: ([, sold]) => sold, width: "50%", cell: ([, sold]) => <BarValue value={sold} max={PRODUCTS[0][1]} text={String(sold)} /> }]} />
        </Panel>
      </PanelGrid>
    </>
  );
}

const SECTIONS = [
  { id: "sales", title: "Sales", links: [["#dashboard-3", "Overview"], ["#dashboard-3/orders", "Orders"]] },
  { id: "account", title: "Account", links: [["#settings", "Settings"], ["#login", "Sign out"]] },
] as const;

export function Dashboard3() {
  const orders = location.hash === "#dashboard-3/orders";
  const [menu, setMenu] = useState(true);
  return (
    <Screen title="Sales" sample="sales" density="compact" header={<Button variant="ghost" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? "Hide menu" : "Show menu"}</Button>}>
      <AppBody>
        {menu ? (
          <Sidebar aria-label="Menu" className="sales-side">
            <nav aria-label="Sales">
              <Accordion multiple defaultValue={["sales", "account"]}>
                {SECTIONS.map((s) => (
                  <AccordionItem key={s.id} value={s.id} title={s.title}>
                    {s.links.map(([href, label]) => <a key={href} href={href} aria-current={href === (orders ? "#dashboard-3/orders" : "#dashboard-3") ? "page" : undefined}>{label}</a>)}
                  </AccordionItem>
                ))}
              </Accordion>
            </nav>
            <div className="sales-user"><Avatar name="Siti Rahma" /><span><b>Siti Rahma</b><br />Sales lead</span></div>
          </Sidebar>
        ) : null}
        <Main>{orders ? <Orders /> : <Overview />}</Main>
      </AppBody>
    </Screen>
  );
}
