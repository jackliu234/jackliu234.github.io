Posts in this folder are kept but not built into the site. They use the same
`YYYY/MM/<slug>.md` layout (plus an optional `YYYY/MM/<slug>/` image folder) as
`content/published/`, so moving one back restores its old address.

    make posts                              # list both folders
    make unpublish post=2019/07/algo        # published -> unpublished
    make republish post=2019/07/algo        # unpublished -> published
