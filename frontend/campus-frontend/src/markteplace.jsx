import { useState, useEffect } from 'react';

export default function Marketplace({ onLogout }) {
  const [products, setProducts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({ title: '', price: '', description: '', listingType: 'SELL', imageUrl: '' });
  const [loading, setLoading] = useState(true);

  // 1. FETCH PRODUCTS FROM BACKEND ON LOAD
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem('marketplace_token');
      const response = await fetch('http://localhost:5000/api/products', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setProducts(data);
      }
    } catch (error) {
      console.error("Failed to fetch products", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. ADD A NEW ITEM TO DATABASE
  const handleAddItem = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('marketplace_token');
    
    // Convert single imageUrl into an array as expected by our Prisma schema (images: String[])
    const payload = {
      ...newItem,
      price: parseFloat(newItem.price), // Ensure price is a number
      images: newItem.imageUrl ? [newItem.imageUrl] : [] 
    };

    try {
      const response = await fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert("Item listed successfully!");
        setShowAddForm(false);
        setNewItem({ title: '', price: '', description: '', listingType: 'SELL', imageUrl: '' });
        fetchProducts(); // Refresh the feed!
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.error}`);
      }
    } catch (error) {
      console.error("Failed to post item", error);
    }
  };

  // 3. EXPRESS INTEREST (SAVE TO DB)
  const handleInterest = async (productId, productTitle) => {
    const token = localStorage.getItem('marketplace_token');
    
    try {
      const response = await fetch(`http://localhost:5000/api/products/${productId}/interest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: `Hi, I am interested in your ${productTitle}!` })
      });

      const data = await response.json();
      if (response.ok) {
        alert(`🎉 Interest expressed! Seller will be notified.`);
      } else {
        alert(data.error); // E.g., "You already expressed interest" or "Cannot express interest in own item"
      }
    } catch (error) {
      console.error("Failed to express interest", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-blue-600 text-white p-4 shadow-md flex justify-between items-center">
        <h1 className="text-xl font-bold">Campus Connect</h1>
        <div className="flex gap-4">
          <button onClick={() => setShowAddForm(!showAddForm)} className="bg-white text-blue-600 px-4 py-2 rounded-md text-sm font-semibold hover:bg-gray-100">
            {showAddForm ? 'Close Form' : '+ Post Item'}
          </button>
          <button onClick={onLogout} className="bg-blue-700 px-4 py-2 rounded-md text-sm font-semibold hover:bg-blue-800">
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6">
        {showAddForm && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-gray-200">
            <h2 className="text-lg font-bold mb-4">Post a New Item</h2>
            <form onSubmit={handleAddItem} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" placeholder="Item Title" required className="border p-2 rounded"
                value={newItem.title} onChange={(e) => setNewItem({...newItem, title: e.target.value})} />
              
              <input type="number" placeholder="Price (₹)" required className="border p-2 rounded"
                value={newItem.price} onChange={(e) => setNewItem({...newItem, price: e.target.value})} />
              
              <select className="border p-2 rounded" value={newItem.listingType} onChange={(e) => setNewItem({...newItem, listingType: e.target.value})}>
                <option value="SELL">Sell</option>
                <option value="RENT">Rent</option>
              </select>

              <input type="url" placeholder="Image URL (e.g. https://.../image.jpg)" className="border p-2 rounded"
                value={newItem.imageUrl} onChange={(e) => setNewItem({...newItem, imageUrl: e.target.value})} />

              <input type="text" placeholder="Short Description" required className="border p-2 rounded md:col-span-2"
                value={newItem.description} onChange={(e) => setNewItem({...newItem, description: e.target.value})} />
              
              <button type="submit" className="bg-green-600 text-white p-2 rounded font-bold hover:bg-green-700 md:col-span-2">
                List Item on Marketplace
              </button>
            </form>
          </div>
        )}

        <h2 className="text-2xl font-bold text-gray-800 mb-6">Recent Listings</h2>
        
        {loading ? (
          <p className="text-gray-500">Loading marketplace items...</p>
        ) : products.length === 0 ? (
          <p className="text-gray-500">No items listed yet. Be the first!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
                {/* Image Rendering */}
                {product.images && product.images.length > 0 ? (
                  <img src={product.images[0]} alt={product.title} className="w-full h-48 object-cover border-b" />
                ) : (
                  <div className="w-full h-48 bg-gray-200 flex items-center justify-center text-gray-400 border-b">No Image</div>
                )}
                
                <div className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold text-gray-800 line-clamp-1">{product.title}</h3>
                    <span className={`px-2 py-1 text-xs font-bold rounded ${product.listingType === 'SELL' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'}`}>
                      {product.listingType}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-blue-600 mb-3">₹{product.price}</p>
                  <p className="text-gray-600 text-sm mb-4 h-10 line-clamp-2">{product.description}</p>
                  
                  <div className="border-t pt-4 flex justify-between items-center mt-4">
                    <span className="text-xs text-gray-500 font-medium">
                      Sold by: {product.seller?.name || 'Unknown'}
                    </span>
                    <button 
                      onClick={() => handleInterest(product.id, product.title)}
                      className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800"
                    >
                      Express Interest
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}