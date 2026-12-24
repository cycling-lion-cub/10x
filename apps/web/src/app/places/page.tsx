import { PlaceList } from "../../places/place-list";
import * as styles from "./page.css";

export default function PlacesPage() {
  return (
    <main className={styles.main}>
      <h1>Places</h1>
      <PlaceList />
    </main>
  );
}
