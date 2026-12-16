---
layout: page
title: To-Do Manager
description: Backend Developer · Spring MVC · 01/2024 – 03/2024
img: assets/img/projects/todo-1.svg
gallery:
  - assets/img/projects/todo-1.svg
  - assets/img/projects/todo-2.svg
tags: [Java, Spring MVC, Spring Security, Hibernate Validator, Bootstrap]
importance: 5
category: personal
---

## 📌 Project Overview

A Spring MVC web application for managing daily tasks, featuring secure authentication, full CRUD operations, form validation and a responsive Bootstrap UI, following the MVC pattern for a clean architecture.

Repository: [github.com/QuangThanhG13/todo-manager](https://github.com/QuangThanhG13/todo-manager)

**Team size:** 1

---

## 🚀 Features

- User authentication with **Spring Security**
- Create, read, update and delete to-do items
- Toggle completion status with interactive switches
- Form validation for creating / editing to-dos (**Hibernate Validator**)
- Date picker for task deadlines
- Responsive design with Bootstrap
- Internationalized messages (English / French)

---

## 🏗️ Architecture

- Request flow built around Spring MVC's `DispatcherServlet` → controllers → service → JSP views
- Packages: `login`, `todo` (controller + service), `security`, `welcome`, `common` (global exception handling), `model`
- Views: JSP + JSTL with shared header / navigation / footer fragments

---

## ⚙️ Tech Stack

- **Backend**: Spring MVC, Spring Security, Hibernate Validator
- **Frontend**: JSP, JSTL, Bootstrap 3, jQuery, Bootstrap Datepicker
- **Build & deploy**: Maven, Apache Tomcat (WAR)
- **Version control**: Git

---

## 💡 Responsibilities

- Designed and implemented the complete system architecture using Spring MVC
- Built the user authentication module with Spring Security
- Developed CRUD functionality for to-do items
- Integrated form validation and error handling
- Designed a responsive UI using JSP, JSTL and Bootstrap
- Deployed the application with Apache Tomcat and Maven
