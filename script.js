
class Course {
    constructor(obj) {
        this.id = obj.id ?? "Unknown ID";
        this.title = obj.title ?? "Untitled";
        this.department = obj.department ?? "Unknown Department";
        this.level = obj.level ?? null;
        this.credits = obj.credits ?? null;
        this.instructor = obj.instructor ?? "TBA";
        this.description = obj.description ?? "No description";
        this.semester = obj.semester ?? "Unknown Semester";
    }

    getDetailsHTML() {
        return `
            <p><strong>ID:</strong> ${this.id}</p>
            <p><strong>Title:</strong> ${this.title}</p>
            <p><strong>Department:</strong> ${this.department}</p>
            <p><strong>Level:</strong> ${this.level}</p>
            <p><strong>Credits:</strong> ${this.credits}</p>
            <p><strong>Instructor:</strong> ${this.instructor}</p>
            <p><strong>Description:</strong> ${this.description}</p>
            <p><strong>Semester:</strong> ${this.semester}</p>
        `;
    }
}


let courses = [];
let filteredCourses = [];

const fileInput = document.getElementById("fileInput");
const errorMsg = document.getElementById("errorMsg");
const courseList = document.getElementById("courseList");
const detailsBox = document.getElementById("detailsBox");

const levelFilter = document.getElementById("levelFilter");
const creditsFilter = document.getElementById("creditsFilter");
const instructorFilter = document.getElementById("instructorFilter");

const sortSelect = document.getElementById("sortSelect");


fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onerror = () => {
        errorMsg.textContent = "Error reading file.";
    };

    reader.onload = () => {
        try {
            const rawData = JSON.parse(reader.result);

            courses = rawData.map(obj => new Course(obj));
            filteredCourses = [...courses];

            populateFilterDropdowns();
            renderList();

            errorMsg.textContent = "";
        } catch (e) {
            errorMsg.textContent = "Invalid JSON format.";
        }
    };

    reader.readAsText(file);
});


function populateFilterDropdowns() {
    fillDropdown(levelFilter, new Set(courses.map(c => c.level)));
    fillDropdown(creditsFilter, new Set(courses.map(c => c.credits)));
    fillDropdown(instructorFilter, new Set(courses.map(c => c.instructor)));
}

function fillDropdown(select, values) {
    select.innerHTML = '<option value="">All</option>';
    values.forEach(v => {
        if (v !== null && v !== undefined)
            select.innerHTML += `<option value="${v}">${v}</option>`;
    });
}



[levelFilter, creditsFilter, instructorFilter].forEach(select => {
    select.addEventListener("change", applyFilters);
});

function applyFilters() {
    filteredCourses = courses.filter(course => {
        const levelOK = !levelFilter.value || course.level == levelFilter.value;
        const creditsOK = !creditsFilter.value || course.credits == creditsFilter.value;
        const instOK = !instructorFilter.value || course.instructor === instructorFilter.value;

        return levelOK && creditsOK && instOK;
    });

    applySorting();
}



sortSelect.addEventListener("change", applySorting);

function applySorting() {
    const val = sortSelect.value;

    if (val.startsWith("title")) {
        filteredCourses.sort((a, b) =>
            val.endsWith("asc")
                ? a.title.localeCompare(b.title)
                : b.title.localeCompare(a.title)
        );
    }

    if (val.startsWith("id")) {
        filteredCourses.sort((a, b) =>
            val.endsWith("asc")
                ? a.id.localeCompare(b.id)
                : b.id.localeCompare(a.id)
        );
    }

    if (val.startsWith("sem")) {
        filteredCourses.sort((a, b) =>
            val.endsWith("asc")
                ? semValue(a.semester) - semValue(b.semester)
                : semValue(b.semester) - semValue(a.semester)
        );
    }

    renderList();
}

function semValue(semStr) {
    const [season, year] = semStr.split(" ");
    const map = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 };

    return parseInt(year) * 10 + (map[season] ?? 0);
}



function renderList() {
    courseList.innerHTML = "";

    filteredCourses.forEach(course => {
        const li = document.createElement("li");
        li.textContent = `${course.id} – ${course.title}`;
        li.addEventListener("click", () => {
            detailsBox.innerHTML = course.getDetailsHTML();
        });
        courseList.appendChild(li);
    });
}
