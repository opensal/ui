"use client"

import { Slider as BaseSlider } from "@base-ui/react/slider"

type SliderProps = Omit<BaseSlider.Root.Props<number>, "onValueChange"> & { onValueChange?: (value: number) => void }

function Slider({ onValueChange, ...props }: SliderProps) {
  return <BaseSlider.Root data-slot="slider" onValueChange={(value) => onValueChange?.(value as number)} {...props} />
}

function SliderControl(props: BaseSlider.Control.Props) {
  return <BaseSlider.Control data-slot="slider-control" {...props} />
}

function SliderTrack(props: BaseSlider.Track.Props) {
  return <BaseSlider.Track data-slot="slider-track" {...props} />
}

function SliderThumb(props: BaseSlider.Thumb.Props) {
  return <BaseSlider.Thumb data-slot="slider-thumb" {...props} />
}

export { Slider, SliderControl, SliderThumb, SliderTrack }
