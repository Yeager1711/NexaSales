import 'normalize.css';
import './GlobalStyles/GlobalStyles.css';
import { ApiProvider } from './lib/apiContext/apiContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'aos/dist/aos.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <head>
                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
                />
            </head>
            <body>
                <ApiProvider>
                    <main className="container">{children}</main>
                    <ToastContainer
                        position="top-right"
                        autoClose={3000}
                        hideProgressBar={false}
                        closeOnClick
                        pauseOnHover
                        draggable
                        theme="light"
                        style={{ zIndex: 2147483647 }}
                    />
                </ApiProvider>
            </body>
        </html>
    );
}
