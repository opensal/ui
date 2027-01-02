"use client"

import * as React from "react"

import type { Picture as Drawing } from "../../shared/art/picture"
import { cn } from "../lib/utils"
import { Picture } from "../main/parts"

type SceneProps = React.ComponentProps<"div"> & { /** For a narrow place. */ picture: Drawing; /** For a wide one, where the first picture would be cut. */ wide?: Drawing }

/** A landscape behind the top of a page. It follows light and dark. Give it a height, and keep words in the upper half. */
function Scene({ picture, wide, className, children, ...props }: SceneProps) {
  return (
    <div {...props} className={cn("@container/scene relative isolate min-h-44 w-full overflow-hidden bg-scene-sky", className)}>
      <Picture picture={picture} fill preserveAspectRatio="xMidYMax slice" className={cn("-z-10", wide && "@min-[35rem]/scene:hidden")} />{wide && <Picture picture={wide} fill preserveAspectRatio="xMidYMax slice" className="-z-10 hidden @min-[35rem]/scene:block" />}
      {children}
    </div>
  )
}

export { Scene, type SceneProps }
