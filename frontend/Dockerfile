# Reference: https://www.docker.com/blog/how-to-dockerize-react-app/

# define base image
FROM node:18-alpine

# define working directory
WORKDIR /app

# copy over package.json and package-lock.json
COPY package*.json ./

# install dependencies
RUN npm install
RUN npm install -g serve

# copy over the rest of the project files
COPY . .

# build the application
RUN npm run build

# expose the port and serve the application
EXPOSE 5173
CMD ["serve", "-s", "dist", "-l", "5173"]
