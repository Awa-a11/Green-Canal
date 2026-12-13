// Green Canal - Environmental Opportunities in Ottawa

const GARDENS_API =
    "https://maps.ottawa.ca/arcgis/rest/services/Community_Gardens/MapServer/0/query?where=1%3D1&outFields=GARDEN,STATUS,LEGAL_ADDR,NOTES,LINK&returnGeometry=false&f=json";

let allActivities = [];
let currentCategory = "All";
let selectedActivity = null;


// LOCAL ENVIRONMENTAL ORGANIZATIONS

const localActivities = [

    {
        name: "Tree Planting and Tree Care",
        category: "Tree Planting",
        organizer: "Forêt Capitale Forest",
        location: "Ottawa and the National Capital Region",
        description:
            "Discover volunteer opportunities involving tree planting, tree care, nursery work and community events.",
        image: "images/tree-planting.jpg",
        link: "https://foretcapitaleforest.ca/volunteer/",
        searchText: "tree planting trees forest nature volunteering Ottawa"
    },

    {
        name: "Shoreline Cleanups",
        category: "River and Water",
        organizer: "Ottawa Riverkeeper",
        location: "Ottawa River watershed",
        description:
            "Take part in shoreline cleanups and help remove garbage from areas around local waterways.",
        image: "images/river-cleanup.jpg",
        link: "https://ottawariverkeeper.ca/home/involved/volunteer/",
        searchText: "river shoreline cleanup garbage water volunteering Ottawa"
    },

    {
        name: "Riverwatchers",
        category: "River and Water",
        organizer: "Ottawa Riverkeeper",
        location: "Ottawa River and its tributaries",
        description:
            "Learn how to support local waterways through community science, observation, education and outreach.",
        image: "images/water-monitoring.jpg",
        link: "https://ottawariverkeeper.ca/home/involved/volunteer/",
        searchText: "riverwatchers water quality science monitoring river Ottawa"
    },

    {
        name: "EcoYouth Ottawa",
        category: "Learning and Action",
        organizer: "Ecology Ottawa",
        location: "Ottawa",
        description:
            "Explore environmental education initiatives, school gardens and hands-on projects for young people.",
        image: "images/climate-workshop.jpg",
        link: "https://www.ecologyottawa.ca/programs",
        searchText: "ecoyouth school gardens workshops education climate Ottawa"
    },

    {
        name: "Community Climate Action",
        category: "Learning and Action",
        organizer: "Ecology Ottawa",
        location: "Ottawa",
        description:
            "Explore community resources and ways residents can take part in local environmental and climate action.",
        image: "images/climate-workshop.jpg",
        link: "https://www.ecologyottawa.ca/programs",
        searchText: "climate action community environment workshop advocacy Ottawa"
    },

    {
        name: "Ottawa Parks and Greenspace",
        category: "Nature and Green Spaces",
        organizer: "City of Ottawa",
        location: "Ottawa",
        description:
            "Explore the City's public parks and green spaces using its open data map.",
        image: "images/nature-walk.jpg",
        link: "https://open.ottawa.ca/datasets/cfb079e407494c33b038e86c7e05288e_24",
        searchText: "parks greenspace nature walking outdoor Ottawa city"
    }

];


// PAGE NAMES

const pageNames = {
    home: "Home",
    volunteerPage: "Explore Opportunities",
    eventDetails: "Opportunity Details",
    helpPage: "Help and FAQ"
};


// CHANGE PAGES

function showPage(pageId, category) {

    const selectedPage = document.getElementById(pageId);

    if (!selectedPage || !pageNames[pageId]) {
        showMessage("Sorry, this page could not be found.");
        return;
    }

    document.querySelectorAll(".page").forEach(function(page) {
        page.classList.remove("active");
    });

    selectedPage.classList.add("active");

    const breadcrumb = document.getElementById("breadcrumb");
    const breadcrumbCurrent = document.getElementById("breadcrumbCurrent");

    if (pageId === "home") {
        breadcrumb.style.display = "none";
    } else {
        breadcrumb.style.display = "block";
        breadcrumbCurrent.textContent = " / " + pageNames[pageId];
    }

    document.querySelectorAll(".nav-link").forEach(function(link) {
        link.classList.toggle("active", link.dataset.page === pageId);
    });

    if (pageId === "volunteerPage") {

        if (category) {
            currentCategory = category;
        }

        updateFilterButtons();
        searchEvents();
    }

    window.scrollTo(0, 0);
}


// UPDATE FILTER BUTTONS

function updateFilterButtons() {

    document.querySelectorAll(".filter-button").forEach(function(button) {

        button.classList.toggle(
            "active",
            button.dataset.category === currentCategory
        );

    });

}


// FILTER ACTIVITIES

function filterCategory(category) {

    currentCategory = category;

    updateFilterButtons();

    searchEvents();

}


// LOAD THE CITY OF OTTAWA COMMUNITY GARDENS

async function loadGardens() {

    const status = document.getElementById("apiStatus");

    try {

        const response = await fetch(GARDENS_API);

        if (!response.ok) {
            throw new Error("The garden data could not be loaded.");
        }

        const data = await response.json();

        if (data.error) {
            throw new Error("The City data service returned an error.");
        }

        const gardens = data.features || [];

        gardens.forEach(function(garden) {

            const info = garden.attributes;

            const gardenName = info.GARDEN || "Community Garden";

            const gardenAddress =
                info.LEGAL_ADDR || "Address not listed";

            const gardenStatus =
                info.STATUS || "Check the City data for current status";

            const gardenLink =
                info.LINK ||
                "https://open.ottawa.ca/datasets/a10c38f436964573b547d84a1267bd92_0";

            allActivities.push({

                name: gardenName,

                category: "Community Gardens",

                organizer: "City of Ottawa data",

                location: gardenAddress,

                description:
                    "This community garden appears in the City of Ottawa's public garden location dataset. " +
                    "Listed status: " + gardenStatus +
                    ". Check the linked information for more details.",

                image: "images/community-garden.jpg",

                link: gardenLink,

                searchText:
                    (
                        gardenName + " " +
                        gardenAddress + " " +
                        gardenStatus + " community garden Ottawa"
                    ).toLowerCase()

            });

        });

        status.textContent =
            "Community garden locations loaded from the City of Ottawa public dataset. Other listings link to local organizations.";

    } catch (error) {

        console.error("Green Canal garden API error:", error);

        status.textContent =
            "Community garden locations could not be loaded right now. The other environmental opportunities are still available.";

    }

}


// CREATE ACTIVITY CARDS

function renderActivities(activities) {

    const eventGrid = document.getElementById("eventGrid");

    eventGrid.innerHTML = "";

    activities.forEach(function(activity) {

        const card = document.createElement("article");

        card.className = "event-card";

        card.dataset.category = activity.category;


        // Activity image

        const image = document.createElement("img");

        image.src = activity.image;

        image.alt = activity.name;

        image.onerror = function() {
            this.style.display = "none";
        };


        // Card content

        const content = document.createElement("div");

        content.className = "event-card-content";


        // Category label

        const category = document.createElement("span");

        category.className = "event-category";

        category.textContent = activity.category;


        // Activity title

        const title = document.createElement("h3");

        title.textContent = activity.name;


        // Description

        const description = document.createElement("p");

        description.textContent = activity.description;


        // Organization and location

        const meta = document.createElement("div");

        meta.className = "event-meta";

        const organizer = document.createElement("span");

        organizer.textContent = "Organization: " + activity.organizer;

        const location = document.createElement("span");

        location.textContent = "Location: " + activity.location;

        meta.append(organizer, location);


        // Details button

        const button = document.createElement("button");

        button.className = "action-button";

        button.textContent = "View Details";

        button.addEventListener("click", function() {

            openEvent(activity);

        });


        content.append(
            category,
            title,
            description,
            meta,
            button
        );

        card.append(image, content);

        eventGrid.appendChild(card);

    });

}


// SEARCH AND FILTER

function searchEvents() {

    const input = document.getElementById("searchInput");

    const searchValue = input.value.toLowerCase().trim();

    const cards = document.querySelectorAll(".event-card");

    let found = 0;

    cards.forEach(function(card) {

        const activityName =
            card.querySelector("h3").textContent.toLowerCase();

        const activityText =
            card.textContent.toLowerCase();

        const matchesSearch =
            activityName.includes(searchValue) ||
            activityText.includes(searchValue);

        const matchesCategory =
            currentCategory === "All" ||
            card.dataset.category === currentCategory;

        const visible = matchesSearch && matchesCategory;

        card.style.display = visible ? "block" : "none";

        if (visible) {
            found++;
        }

    });

    const errorMessage = document.getElementById("searchError");

    errorMessage.style.display =
        cards.length > 0 && found === 0 ? "block" : "none";

}


// SAVE PREFERRED CATEGORY

function savePreference() {

    const preference =
        document.getElementById("savedCategory").value;

    localStorage.setItem("greenCanalPreference", preference);

    const message =
        document.getElementById("preferenceMessage");

    message.textContent = preference
        ? "Your preferred category has been saved!"
        : "No preferred category selected.";

}


// LOAD SAVED CATEGORY

function loadPreference() {

    const savedPreference =
        localStorage.getItem("greenCanalPreference");

    const preferenceSelect =
        document.getElementById("savedCategory");

    if (
        savedPreference &&
        preferenceSelect.querySelector(
            'option[value="' + savedPreference + '"]'
        )
    ) {

        preferenceSelect.value = savedPreference;

        document.getElementById("preferenceMessage").textContent =
            "Your preferred category: " + savedPreference;

    }

}


// OPEN DETAILS PAGE

function openEvent(activity) {

    selectedActivity = activity;

    document.getElementById("eventTitle").textContent =
        activity.name;

    document.getElementById("eventDescription").textContent =
        activity.description;

    document.getElementById("eventCategory").textContent =
        activity.category;

    document.getElementById("eventOrganizer").textContent =
        activity.organizer;

    document.getElementById("eventLocation").textContent =
        activity.location;


    // Change the large image on the details page

    const detailsImage =
        document.getElementById("detailsImage");

    detailsImage.src = activity.image;

    detailsImage.alt = activity.name;


    // Change the external link

    const link = document.getElementById("eventLink");

    link.href = activity.link;

    link.textContent = "Visit Organization Website";

    showPage("eventDetails");

}


// MESSAGE

function showMessage(message) {

    alert(message);

}


// START WEBSITE

document.addEventListener("DOMContentLoaded", function() {

    loadPreference();

    showPage("home");

    // Show the local organization listings first.

    allActivities = localActivities.slice();

    renderActivities(allActivities);

    // Then add the community garden data from Ottawa.

    loadGardens().then(function() {

        renderActivities(allActivities);

        searchEvents();

    });

});

// AI Model used ChatGpt