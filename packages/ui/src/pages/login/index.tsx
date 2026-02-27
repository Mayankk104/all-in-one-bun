import { type ChangeEvent, useEffect, useState } from "react";
import { useAuth } from "../../providers/Auth";
import styles from "./index.module.scss";
import { useNavigate } from "react-router";
import axios from "../../utils/axios";

export default function Login() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const navigate = useNavigate();
	const { isAuthenticated } = useAuth();
	

	const { login } = useAuth();

	useEffect(() => {
		if (isAuthenticated) navigate('/');
	}, [isAuthenticated])

	function changeHandler(e: ChangeEvent<HTMLInputElement>) {
		if (e.target.name === "email") setEmail(e.target.value);
		if (e.target.name === "password") setPassword(e.target.value);
	}

	async function submitHandler() {
		const response = await axios.post('/auth/login', { email, password });		
		if (response.status === 200) navigate('/');
		const {user, token} = response.data;
		login(user, token);
	}

	return (
		<form className={styles.form} onSubmit={submitHandler}>
			<input type="email" placeholder="Email" name="email" onChange={changeHandler} />
			<input type="password" placeholder="Password" name="password" onChange={changeHandler} />
			<button type="button" onClick={submitHandler}>
				Login
			</button>
		</form>
	);
}
