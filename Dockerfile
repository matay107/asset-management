#Creates a layer from node:alpine image.
FROM node:alpine

#Creates directories
RUN mkdir -p /usr/src

#Sets an environment variable
ENV PORT 3000
ENV TZ=Asia/Bangkok

#Sets the working directory for any RUN, CMD, ENTRYPOINT, COPY, and ADD commands
WORKDIR /usr/src

#Copy new files or directories into the filesystem of the container
COPY . /usr/src

#Execute commands in a new layer on top of the current image and commit the results
RUN npm install

#Execute command to make db schema
RUN prisma generate

#Execute commands in a new layer on top of the current image and commit the results
RUN npm run build

#Informs container runtime that the container listens on the specified network ports at runtime
EXPOSE 3000

#Allows you to configure a container that will run as an executable
ENTRYPOINT ["npm", "run","start"]