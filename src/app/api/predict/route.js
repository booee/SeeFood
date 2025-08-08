import { NextResponse } from 'next/server'
import axios from 'axios'

export async function POST (request) {
  try {
    const { image } = await request.json()
    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    const apiKey = process.env.ROBOFLOW_API_KEY
    const modelId = process.env.ROBOFLOW_MODEL_ID
    const version = process.env.ROBOFLOW_MODEL_VERSION || '1'

    if (!apiKey || !modelId) {
      return NextResponse.json({ error: 'Missing ROBOFLOW env vars' }, { status: 500 })
    }

    const { data } = await axios({
      method: 'POST',
      url: `https://serverless.roboflow.com/${modelId}/${version}`,
      params: {
        api_key: apiKey
      },
      data: image,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    })

    const {
      predictions
    } = data

    let isHotdog = false
    let hotdogCount = 0
    let confidence = 1
    let classification
    if (predictions?.length) {
      isHotdog = true
      hotdogCount = predictions.length
      confidence = predictions[0]?.confidence || 0
      classification = predictions[0]?.class
    }

    return NextResponse.json({ isHotdog, hotdogCount, confidence, classification, raw: data })
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Unexpected error' }, { status: 500 })
  }
}

/*
    ex not_hotdog resp:
    {
      inference_id: '...',
      time: 0.03449683400049253,
      image: { width: 2500, height: 1312 },
      predictions: []
    }

    ex hotdog resp:
    {
      inference_id: '...',
      time: 0.051815153998177266,
      image: { width: 3060, height: 2033 },
      predictions: [
        {
          x: 1356.5,
          y: 1015,
          width: 2713,
          height: 1992,
          confidence: 0.9658879041671753,
          class: 'Hotdog',
          class_id: 0,
          detection_id: '18758b24-c3d2-46a6-bc67-a947133d4d18'
        }
      ]
    }
    */
