import './locale';
import { mount } from 'svelte';
import TabSwitcherPage from './window/TabSwitcherPage.svelte';
import './app.css';

mount(TabSwitcherPage, { target: document.getElementById('app')! });
