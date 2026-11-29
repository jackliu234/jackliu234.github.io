PY := .venv/bin/python
# The repository root is what GitHub Pages serves (branch main, folder /).
SITE_ROOT := ..

.PHONY: setup build serve publish clean

setup:            ## create the virtualenv and install dependencies
	python3 -m venv .venv && .venv/bin/pip install -q -r requirements.txt

build:            ## build the site into ./public
	$(PY) build.py

serve:            ## build, serve at http://localhost:4000, rebuild + live-reload on changes
	$(PY) build.py serve 4000

publish: build    ## build, then copy ./public to the repository root for GitHub Pages
	rsync -a --delete \
	  --exclude '/.git' --exclude '/.gitignore' --exclude '/.DS_Store' \
	  --exclude '/_src' --exclude '/_config.yml' --exclude '/README.md' \
	  public/ $(SITE_ROOT)/
	@echo "  published to the repo root; now commit and push"

clean:            ## remove build output and the thumbnail cache
	rm -rf public public.tmp public.old .cache
