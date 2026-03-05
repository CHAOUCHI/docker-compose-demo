FROM node AS build

WORKDIR /app

# Vite a besoin de ses variables d'envrionnements avant npm run build
# Par défaut vite va les lire depuis le fichier .env
# Je ne veux pas de fichier .env sur le serveur de production uniquement compose.yaml
# Pour définir les variables d'envrionnement dans le compose.yaml je dois :
#   - ARG : déclarer la variable en tant qu'argument docker (disponible au build)
#   - ENV : déclarer la varibale d'envrionnement utilisé par vite pendant npm build
ARG VITE_API_HOST
ENV VITE_API_HOST=$VITE_API_HOST
COPY . .
RUN npm i
RUN npm run build


FROM httpd

COPY --from=build /app/dist /usr/local/apache2/htdocs/