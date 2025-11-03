import React, { useContext } from 'react'
import './FoodDisplay.css'
import { StoreContext } from '../context/StoreContext'
import FoodItem from '../FoodItem/FoodItem'

const FoodDisplay = ({category}) => {

    const {food_list, searchQuery} = useContext(StoreContext)
  return (
    <div className='food-display' id='food-display'>
        <h2>Top dishes near you</h2>
        <div className="food-display-list">
            {food_list.filter((f)=>
                (category==='All' || category===f.category) &&
                (!searchQuery || f.name.toLowerCase().includes(searchQuery.toLowerCase()))
              ).map((item,index)=>{
                return <FoodItem key={index} id={item._id} name={item.name} description={item.description} price={item.price} image={item.image}/>
              })}
        </div>
    </div>
  )
}

export default FoodDisplay