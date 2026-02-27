import { useNavigate } from 'react-router';
import { useAuth } from '../../providers/Auth';
import { useEffect, useState } from 'react';
import axios from '../../utils/axios';
import styles from './home.module.scss';



export default function Home() {
	const navigator = useNavigate();
	const [num, setNum] = useState(0);
	const { isAuthenticated, user: { user, token } } = useAuth();

	useEffect(() => {
		const insternal = setInterval(async () => {
			try {
				const data = await axios.get('/');
				setNum(data.data.num);
			} catch (error) {
				console.log(error);
			}
		}, 2000);

		return () => {
			clearInterval(insternal);
		}
	}, [])


	useEffect(() => {
		if (!isAuthenticated) navigator('/login');
	}, [isAuthenticated])

	return (
		<div className={styles.content}>
			<h1>Home Page</h1>
			<p>name: {user?.username}</p>
			<p>email: {user?.email}</p>
			<p>role: {user?.role}</p>
			<p>token: {token}</p>
			<p>number: ${num}</p>
		</div>
	)
}
