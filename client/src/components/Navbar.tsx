import logo from '../assets/logo.svg'
import todo from '../assets/todo.svg'
import cup from '../assets/cup.svg'
import { NavLink } from 'react-router-dom';

const links = [
    { to: "/", label: "Todo", icon: todo, end: true },
    { to: "/api", label: "API", icon: cup, end: false },
];

function Navbar() {
    return (
        <nav className="side-nav" aria-label="Menu utama">
            <img className="side-logo" src={logo} alt="Todoable" />
            <ul>
                {links.map(({ to, label, icon, end }) => (
                    <li key={to}>
                        <NavLink to={to} end={end} className="side-link" aria-label={label} title={label}>
                            <img src={icon} alt="" width={25} height={25} />
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

export default Navbar