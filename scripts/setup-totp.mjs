// Execute somente no SEU terminal. Não compartilhe a saída nem envie ao GitHub.
import {randomBytes} from 'node:crypto';
const bytes=randomBytes(20);let bits=0,value=0,secret='';for(const b of bytes){value=(value<<8)|b;bits+=8;while(bits>=5){bits-=5;secret+='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'[(value>>>bits)&31]}}
console.log('Chave privada para TOTP_SECRET e para seu aplicativo autenticador:');console.log(secret);
console.log('\nCadastro: nome Portfólio ES; tipo baseado em tempo; SHA1; 6 dígitos; 30 segundos.');
console.log('URI opcional (também secreta):');console.log('otpauth://totp/Portfolio%20ES:Elton?secret='+secret+'&issuer=Portfolio%20ES&algorithm=SHA1&digits=6&period=30');
