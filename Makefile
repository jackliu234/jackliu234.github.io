PY := .venv/bin/python
# The site is built and deployed by GitHub Actions on every push to main
# (.github/workflows/pages.yml). These targets are for working locally.

.PHONY: setup build serve clean posts unpublish republish

setup:            ## create the virtualenv and install dependencies
	python3 -m venv .venv && .venv/bin/pip install -q -r requirements.txt

build:            ## build the site into ./public (what GitHub deploys)
	$(PY) build.py

serve:            ## build, serve at http://localhost:4000, rebuild + live-reload on changes
	$(PY) build.py serve 4000

clean:            ## remove build output and the photo cache
	rm -rf public public.tmp public.old .cache

posts:            ## list published and unpublished posts
	$(PY) build.py posts

unpublish:        ## take a post off the site:   make unpublish post=2019/07/algo
	$(PY) build.py move "$(post)" unpublished

republish:        ## put a post back on the site: make republish post=2019/07/algo
	$(PY) build.py move "$(post)" published
