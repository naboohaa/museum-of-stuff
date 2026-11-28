import 'dotenv/config';
import express from 'express';
import {createServer} from 'node:http';
import {Server} from 'socket.io';
import path from 'node:path';
import {registerGame} from './game.js';
const app=express();const server=createServer(app);const io=new Server(server,{maxHttpBufferSize:2e6});
app.use(express.static(path.resolve('dist')));app.get('/health',(_,res)=>res.json({ok:true}));
registerGame(io);server.listen(Number(process.env.PORT)||3001,'0.0.0.0',()=>console.log('Museum server ready'));
