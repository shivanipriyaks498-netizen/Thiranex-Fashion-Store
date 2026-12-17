
import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../models/Product.js";

dotenv.config();

const catalog = {
  Men: [
    "Classic Oversized Shirt", "Slim Fit Casual Shirt", "Regular Fit Formal Shirt",
    "Printed Casual Shirt", "Linen Summer Shirt", "Cotton Polo T-Shirt",
    "Classic Crew Neck T-Shirt", "Oversized Graphic T-Shirt", "Striped T-Shirt",
    "V-Neck T-Shirt", "Premium Hoodie", "Zip-Up Hoodie", "Classic Sweatshirt",
    "Round Neck Sweatshirt", "Casual Denim Jacket", "Bomber Jacket",
    "Lightweight Windcheater", "Formal Blazer", "Casual Linen Blazer",
    "Classic Denim Jeans", "Slim Fit Jeans", "Straight Fit Jeans",
    "Relaxed Fit Jeans", "Cotton Chinos", "Formal Trousers", "Casual Joggers",
    "Track Pants", "Cargo Pants", "Cotton Shorts", "Denim Shorts",
    "Printed Casual Shorts", "Formal Waistcoat", "Traditional Kurta",
    "Cotton Kurta", "Printed Kurta", "Ethnic Nehru Jacket", "Casual Overshirt",
    "Checked Flannel Shirt", "Premium Denim Shirt", "Textured Polo Shirt",
    "Henley T-Shirt", "Thermal Top", "Casual Cardigan", "Knitted Sweater",
    "Winter Puffer Jacket", "Longline T-Shirt", "Sports T-Shirt",
    "Performance Track Jacket", "Premium Cotton Shirt", "Classic Black Shirt"
  ],

  Women: [
    "Gown", "Floral Maxi Dress", "Elegant Midi Dress", "Casual Mini Dress",
    "Bodycon Dress", "A-Line Dress", "Wrap Dress", "Shirt Dress",
    "Party Wear Dress", "Evening Gown", "Floral Kurti", "Straight Fit Kurti",
    "Anarkali Kurti", "Cotton Kurti", "Embroidered Kurti", "Printed Kurti",
    "Designer Kurta Set", "Traditional Salwar Suit", "Palazzo Suit Set",
    "Churidar Suit Set", "Cotton Saree", "Designer Saree", "Printed Saree",
    "Silk Blend Saree", "Georgette Saree", "Crop Top", "Casual Top",
    "Floral Top", "Ribbed Top", "Peplum Top", "Oversized T-Shirt",
    "Women's Polo T-Shirt", "Classic White Shirt", "Linen Shirt",
    "Denim Jacket", "Cropped Jacket", "Women's Hoodie", "Women's Sweatshirt",
    "Knitted Cardigan", "Winter Sweater", "Wide Leg Jeans", "Skinny Fit Jeans",
    "Straight Fit Jeans", "High Waist Jeans", "Palazzo Pants",
    "Formal Trousers", "Cotton Leggings", "Casual Joggers",
    "Pleated Skirt", "Denim Skirt"
  ],

  Accessories: [
    "Classic Leather Handbag", "Everyday Tote Bag", "Mini Shoulder Bag",
    "Crossbody Sling Bag", "Quilted Handbag", "Structured Satchel Bag",
    "Canvas Shopping Tote", "Travel Duffel Bag", "Compact Wallet",
    "Leather Card Holder", "Classic Belt", "Reversible Belt",
    "Fashion Sunglasses", "Aviator Sunglasses", "Round Frame Sunglasses",
    "Classic Wrist Watch", "Minimalist Watch", "Digital Sports Watch",
    "Leather Strap Watch", "Statement Necklace", "Layered Necklace",
    "Pendant Necklace", "Classic Hoop Earrings", "Stud Earrings",
    "Drop Earrings", "Charm Bracelet", "Beaded Bracelet", "Classic Ring Set",
    "Fashion Hair Clips", "Pearl Hair Pins", "Scrunchie Set",
    "Wide Hair Band", "Silk Hair Scarf", "Printed Bandana",
    "Classic Baseball Cap", "Bucket Hat", "Winter Beanie", "Cotton Scarf",
    "Printed Stole", "Woolen Muffler", "Travel Backpack", "Laptop Backpack",
    "Compact Sling Backpack", "Passport Holder", "Travel Organizer",
    "Keychain Set", "Minimalist Tie", "Classic Bow Tie", "Pocket Square Set",
    "Fashion Brooch"
  ],

  Footwear: [
    "Classic White Sneakers", "Everyday Casual Sneakers", "High Top Sneakers",
    "Low Top Sneakers", "Running Shoes", "Training Shoes", "Walking Shoes",
    "Sports Shoes", "Canvas Shoes", "Slip-On Sneakers", "Classic Loafers",
    "Penny Loafers", "Formal Oxford Shoes", "Derby Formal Shoes",
    "Monk Strap Shoes", "Leather Brogues", "Casual Moccasins", "Boat Shoes",
    "Chelsea Boots", "Ankle Boots", "Combat Boots", "Winter Boots",
    "Classic Sandals", "Leather Sandals", "Casual Sliders",
    "Comfort Flip Flops", "Everyday Flip Flops", "Sports Slides",
    "Pool Sliders", "Classic Ballet Flats", "Pointed Toe Flats",
    "Casual Women's Flats", "Mary Jane Shoes", "Women's Loafers",
    "Block Heel Sandals", "Kitten Heel Pumps", "Classic High Heels",
    "Stiletto Heels", "Wedge Sandals", "Platform Sandals",
    "Espadrille Shoes", "Gladiator Sandals", "Traditional Juttis",
    "Embroidered Juttis", "Ethnic Kolhapuri Chappals", "Clogs",
    "Slip-On Casual Shoes", "Lightweight Running Shoes",
    "Outdoor Trekking Shoes", "Classic Formal Pumps"
  ]
};

const colorOptions = {
  Men: ["Black", "White", "Navy Blue", "Charcoal Grey", "Olive", "Beige", "Maroon", "Light Blue"],
  Women: ["Black", "White", "Rose Pink", "Lavender", "Cream", "Blue", "Wine", "Peach", "Green"],
  Accessories: ["Black", "Brown", "Tan", "Gold", "Silver", "Rose Gold", "Cream", "Burgundy"],
  Footwear: ["Black", "White", "Brown", "Beige", "Navy Blue", "Grey", "Tan", "Olive"]
};

const sizeOptions = {
  Men: ["S", "M", "L", "XL", "XXL"],
  Women: ["XS", "S", "M", "L", "XL"],
  Accessories: ["Free Size"],
  Footwear: ["6", "7", "8", "9", "10", "11"]
};

const priceRanges = {
  Men: { base: 699, step: 175 },
  Women: { base: 799, step: 225 },
  Accessories: { base: 299, step: 125 },
  Footwear: { base: 699, step: 225 }
};

function getDescription(category, name, index) {
  const descriptions = {
    Men: [
      `${name} is a versatile addition to a modern men's wardrobe. Its stylish look makes it suitable for everyday outings and casual occasions.`,
      `Refresh your wardrobe with this ${name}. Designed to complement modern styling, it is a great choice for different everyday looks.`,
      `Make a confident style statement with the ${name}. Pair it with your favourite wardrobe essentials for a smart, coordinated outfit.`,
      `The ${name} brings a contemporary touch to men's fashion. A versatile style choice for casual plans and everyday wear.`
    ],
    Women: [
      `${name} brings an elegant touch to a woman's wardrobe. Style it for outings, celebrations or everyday occasions.`,
      `Add a fresh look to your collection with this ${name}. Its versatile style works well for a range of fashion choices.`,
      `The ${name} is designed for a stylish, modern wardrobe. Pair it with complementary accessories to complete your look.`,
      `Choose the ${name} for a fashionable addition to your collection. A versatile option for different occasions and personal styles.`
    ],
    Accessories: [
      `Complete your look with the ${name}. This versatile accessory adds a fashionable finishing touch to your everyday collection.`,
      `The ${name} is a stylish accessory for everyday use. It also makes a thoughtful addition to a fashion gift collection.`,
      `Give your outfit a finishing touch with this ${name}. A versatile accessory designed to complement different personal styles.`,
      `Add the ${name} to your accessory collection for a simple and fashionable way to complete your look.`
    ],
    Footwear: [
      `Step out in style with the ${name}. A versatile footwear choice for your everyday wardrobe and different occasions.`,
      `The ${name} adds a fashionable touch to your footwear collection. Pair it with outfits that match your personal style.`,
      `Choose the ${name} for a fresh addition to your shoe collection. Designed to complement a variety of everyday looks.`,
      `Complete your outfit with the ${name}. A stylish footwear option for casual plans and wardrobe essentials.`
    ]
  };

  return descriptions[category][index % 4];
}

function getImageUrl(category, name, index) {
  const keywords = `${category},fashion,${name}`;
  const lock = index + 1 + category.length * 100;

  return `https://loremflickr.com/800/1000/${encodeURIComponent(keywords)}?lock=${lock}`;
}

function getPrice(category, index) {
  const range = priceRanges[category];
  return range.base + (index % 12) * range.step;
}

async function seedProducts() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from the backend .env file.");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected.");

    let updated = 0;
    let created = 0;

    for (const category of Object.keys(catalog)) {
      const names = catalog[category];

      for (let i = 0; i < names.length; i++) {
        const name = names[i];

        const productData = {
          name,
          description: getDescription(category, name, i),
          price: getPrice(category, i),
          category,
          brand: "Thiranex",
          sizes: sizeOptions[category],
          colors: [
            colorOptions[category][i % colorOptions[category].length],
            colorOptions[category][(i + 3) % colorOptions[category].length]
          ],
          image: getImageUrl(category, name, i)
        };

        const result = await Product.findOneAndUpdate(
          { name, category },
          {
            $set: productData,
            $setOnInsert: {
              stock: 10 + (i % 21),
              isActive: true
            }
          },
          {
            upsert: true,
            new: true,
            setDefaultsOnInsert: true
          }
        );

        if (result.createdAt && result.createdAt.getTime() === result.updatedAt.getTime()) {
          created++;
        } else {
          updated++;
        }
      }

      const count = await Product.countDocuments({
        category,
        isActive: true
      });

      console.log(`${category}: ${count} active products`);
    }

    const total = await Product.countDocuments({ isActive: true });

    console.log("--------------------------------");
    console.log(`Updated products: ${updated}`);
    console.log(`New products: ${created}`);
    console.log(`Total active products: ${total}`);
    console.log("Product update completed.");
  } catch (error) {
    console.error("Product update failed:", error.message);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
}

seedProducts();
