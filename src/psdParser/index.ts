import psdFile from '../assets/output-real-image.psd?url'
import { readPsd } from 'ag-psd';

export const psdParser = () => {
    fetch(psdFile).then(res => res.arrayBuffer()).then(buffer => {
        const psd = readPsd(buffer);
        console.log(psd);
    });
}