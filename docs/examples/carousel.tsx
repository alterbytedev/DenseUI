import { Card } from "../../registry/alterbyte/card";
import { Carousel } from "../../registry/alterbyte/carousel";

export default function Example() {
  return (
    <Carousel label="Sites" className="max-w-sm">
      {["Jakarta", "Surabaya", "Medan"].map((site) => <Card key={site} title={site}>All services normal.</Card>)}
    </Carousel>
  );
}
