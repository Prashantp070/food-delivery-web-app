import React, { useContext, useEffect, useState } from 'react'
import './MyOrders.css'
import { StoreContext } from './../../components/context/StoreContext';
import axios from 'axios';
import { assets } from './../../assets/assets';

const MyOrders = () => {

const {url, token} = useContext(StoreContext);
const [data, setData] = useState([]);

const fetchOrders = async () =>{
    try{
        const response = await axios.post(url+'/api/order/userorders',{},{headers:{token}})
        const rows = Array.isArray(response.data.data)? response.data.data : [];
        rows.sort((a,b)=> new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));
        setData(rows);
    }catch(err){
        console.log(err);
    }
}

useEffect(()=>{
    if(token){
        fetchOrders();
        const id = setInterval(fetchOrders, 5000);
        return ()=> clearInterval(id);
    }
},[token])

  return (
    <div className='my-orders'>
        <h2>My Orders</h2>
        <div className="container">
            {data.map((order, index)=>{
                    return (
                        <div key={index} className="my-orders-order">
                            <img src={assets.parcel_icon} alt="" />
                            <p>{order.items.map((item, index)=>{
                                if(index === order.items.length-1){
                                    return item.name+" x "+item.quantity
                                }else{
                                    return item.name+" x "+item.quantity + ","
                                }
                            })}</p>
                            <p>${order.amount}.00</p>
                            <p>Items: {order.items.length}</p>
                            <p><span>&#x25cf;</span><b>{order.status}</b></p>
                            <div style={{display:'flex', gap:10}}>
                              <button onClick={fetchOrders}>Track Order</button>
                              {!order.payment && (
                                <button onClick={async ()=>{await axios.post(url+'/api/order/cancel',{orderId:order._id},{headers:{token}}); fetchOrders();}}>Cancel</button>
                              )}
                            </div>
                        </div>
                    )
            })}
        </div>
    </div>
  )
}

export default MyOrders