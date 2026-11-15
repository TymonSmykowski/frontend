import { MoonOutlined, SunOutlined } from '@ant-design/icons';
import {Button} from "antd";
import {useContext} from "react";
import {ThemeContext} from "../App.tsx";
export function ThemeButton() {

    const {isDarkMode, toggleTheme} = useContext(ThemeContext)

    return (
        <Button shape={"circle"} onClick={toggleTheme}>
            {isDarkMode ?
                <SunOutlined/> :
                <MoonOutlined/>
            }
        </Button>
    );
}