import orderModel from './../models/orderModel.js';
import userModel from './../models/userModel.js';
import Stripe from "stripe"

const stripeSecret = process.env.STRIPE_SECRET_KEY;
const stripe = stripeSecret ? new Stripe(stripeSecret) : null;

// Placing user order for frontend
const placeOrder = async (req, res) =>{

    const frontend_url = 'http://localhost:5173';
    try {
        const newOrder = new orderModel({
            userId: req.body.userId,
            items: req.body.items,
            amount:Number(req.body.amount),
            address: req.body.address
        })

        await newOrder.save();

        const line_items = req.body.items.map((item)=>({
            price_data :{
                currency: "lkr",
                product_data:{
                    name: item.name
                },
                unit_amount:item.price*100*300
            },
            quantity: item.quantity
        }))

        line_items.push({
            price_data :{
                currency:"lkr",
                product_data:{
                    name:"Delivery Charges"
                },
                unit_amount:2*100*80
            },
            quantity:1
        })

        if(!stripe){
            return res.json({success:false, message:"Payment gateway not configured"})
        }
        const session = await stripe.checkout.sessions.create({
            line_items:line_items,
            mode:'payment',
            success_url:`${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url:`${frontend_url}/verify?success=false&orderId=${newOrder._id}`
        })

        res.json({success:true, session_url:session.url})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:"Error"})
    }
}

// Cash on Delivery order (no Stripe)
const placeOrderCOD = async (req, res) =>{
    try {
        const newOrder = new orderModel({
            userId: req.body.userId,
            items: req.body.items,
            amount:req.body.amount,
            address: req.body.address,
            status: 'Order Placed',
            payment: false
        })
        await newOrder.save();
        // Clear cart on creation for COD
        await userModel.findByIdAndUpdate(req.body.userId,{cartData:{}});
        res.json({success:true, orderId:newOrder._id})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:"Error"})
    }
}

const verifyOrder = async (req, res) =>{
    const {orderId, success} = req.body;
    try {
        if(success=='true'){
            await orderModel.findByIdAndUpdate(orderId,{payment:true});
            const order = await orderModel.findById(orderId);
            if(order){
                await userModel.findByIdAndUpdate(order.userId,{cartData:{}});
            }
            res.json({success:true, message:"Paid"})
        }else{
            await orderModel.findByIdAndDelete(orderId);
            res.json({success:false, message:"Not Paid"})
        }
    } catch (error) {
        console.log(error)
        res.json({success:false, message:"Error"})
    }
}

// user orders for frontend
const userOrders = async (req,res) => {
    try {
        const orders = await orderModel.find({userId:req.body.userId})
        res.json({success:true, data:orders})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:"Error"})
    }
}

// listing orders for admin panel
const listOrders = async (req,res) =>{
   try {
    const orders = await orderModel.find({});
    res.json({success:true, data:orders})
   } catch (error) {
        console.log(error)
        res.json({success:false, message:"Error"})  
   } 
}

// api for updating order status
const updateStatus = async (req, res) =>{
    try {
        await orderModel.findByIdAndUpdate(req.body.orderId,{status:req.body.status})
        res.json({success:true, message:"Status Updated"})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:"Error"})  
    }
}

// Cancel order (if not paid/shipped)
const cancelOrder = async (req, res) =>{
    try {
        const order = await orderModel.findById(req.body.orderId);
        if(!order) return res.json({success:false, message:'Order not found'});
        if(order.payment) return res.json({success:false, message:'Paid orders cannot be canceled'});
        await orderModel.findByIdAndDelete(req.body.orderId);
        res.json({success:true, message:'Order canceled'});
    } catch (error) {
        console.log(error)
        res.json({success:false, message:'Error'})
    }
}

export {placeOrder, placeOrderCOD, verifyOrder, userOrders,listOrders, updateStatus, cancelOrder}