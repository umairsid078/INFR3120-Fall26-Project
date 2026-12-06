var express = require('express');
var router = express.Router();
var itemStore = require('../models/itemStore');
var Item = require('../models/item');
var requireLogin = require('../middleware/auth');

/* GET home page. */

/* GET home page. */
router.get('/', async function(req, res, next) {
    try {
        // Get the latest 5 reports from MongoDB
        var items = await Item.find().sort({ _id: -1 }).limit(5);

        res.render('index', {
            title: 'Campus Finds',
            items: items
        });
    } catch (err) {
        next(err);
    }
});


/* Show the Report an Item page. */
router.get('/items/new', requireLogin, function(req, res) {
    res.render('new-item', { title: 'Report an Item' });
});


/* Save a new item report. */
router.post('/items', requireLogin, async function(req, res, next) {
    try {
        var itemName = req.body.itemName;
        var type = req.body.type;
        var category = req.body.category;
        var location = req.body.location;
        var date = req.body.date;
        var description = req.body.description;

        // Check that all fields are filled out
        if (!itemName || !itemName.trim() ||
            !type || !category ||
            !location || !location.trim() ||
            !date ||
            !description || !description.trim()) {
            return res.send('Please fill out all fields.');
        }

        // Create a new item using the MongoDB model
        var item = new Item({
            itemName: itemName,
            type: type,
            category: category, 
            location: location,
            date: date,
            description: description,
            owner: req.session.user
        });

        // Save the item to MongoDB
        await item.save();

        // Return to the homepage
        res.redirect('/');

    } catch (err) {
        next(err);
    }
});

// Display the edit page for an existing item
router.get('/items/:id/edit', requireLogin, async function(req, res, next) {
    try {
        var item = await Item.findOne({
            _id: req.params.id,
            owner: req.session.user
        });

        if (!item) {
            return res.status(404).send('Item not found or access denied.');
        }

        res.render('edit-item', { item: item });

    } catch (err) {
        next(err);
    }
});

// Update an existing item
router.post('/items/:id/edit', requireLogin, async function(req, res, next) {
    try {
        var item = await Item.findOneAndUpdate(
            {
                _id: req.params.id,
                owner: req.session.user
            },
            {
                itemName: req.body.itemName,
                type: req.body.type,
                category: req.body.category,
                location: req.body.location,
                date: req.body.date,
                description: req.body.description
            },
            { runValidators: true }
        );

        if (!item) {
            return res.status(404).send('Item not found or access denied.');
        }

        res.redirect('/listing');

    } catch (err) {
        next(err);
    }
});

// Delete an existing item
router.post('/items/:id/delete', requireLogin, async function(req, res, next) {
    try {
        var item = await Item.findOneAndDelete({
            _id: req.params.id,
            owner: req.session.user
        });

        if (!item) {
            return res.status(404).send('Item not found or access denied.');
        }

        res.redirect('/listing');

    } catch (err) {
        next(err);
    }
});

module.exports = router;
