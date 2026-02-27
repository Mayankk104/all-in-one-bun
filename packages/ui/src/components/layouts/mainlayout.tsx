import { Outlet } from "react-router";
import NavigationBar from "../navigation/NavigationBar";
import styles from "./index.module.scss";

export default function MainLayout() {
	return (

		<main className={styles.main}>
			<NavigationBar />
			<section className={styles.content}>
				<Outlet />
			</section>
		</main>
	);
}
