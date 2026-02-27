import { NavLink, type NavLinkRenderProps } from "react-router";
import styles from "./NavigationBar.module.scss";

function activeLink(props: NavLinkRenderProps) {
	return props.isActive ? styles.active : "";
}

export default function NavigationBar() {
	return (
		<nav className={styles["main-nav"]}>
			<ul>
				<li>
					<NavLink to={"/"} className={activeLink}>
						Home
					</NavLink>
				</li>
				<li>
					<NavLink to={"/login"} className={activeLink}>
						Login
					</NavLink>
				</li>
			</ul>
		</nav>
	);
}
