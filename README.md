#Level1 - Users
#Level2 - Admin

#https://kriano314.pythonanywhere.com http://127.0.0.1:8000/

#need:
#python 3.11.x [Pythonanwhere] Compatibility
#py -m pip install pipenv in [WebSched/backend]

#FrontEnd
#[WebSched/]
#npm install
#npm run dev

#DO THIS BEFORE RUNNING FRONTEND [NPM RUN DEV]
#Backend
#[WebSched/backend]
#py -m pipenv shell
#pip install -r /path/to/requirements.txt or pip install -r requirements.txt [run in WebSched/ then go to backend]
#python manage.py runserver [in backend]
#copy [Starting development server at <http://127.0.0.1:8000/>] -> [http://127.0.0.1:8000/]
#replace [https://kriano314.pythonanywhere.com] to [http://127.0.0.1:8000]


#IF not http://127.0.0.1:8000 in console
#Remove-Item Env:VITE_API_URL
#npm run dev