import { GestorTareas } from './src/services/GestorTareas';
import { iniciarMenu } from './src/ui/menu';

const gestor = new GestorTareas();
iniciarMenu(gestor);