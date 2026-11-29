import computer from '../assets/computer.svg'

function Navbar() {
    return (
        <nav>
            <div className='container'>
                <img src={computer} alt="Logo" width={24} height={24} />
                <h1>Todoable</h1>
            </div>
        </nav>
    );
}

export default Navbar