import { env } from '../config/env.js'
import { v2 as cloudinary } from 'cloudinary'
import fs from 'fs/promises'

cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET
})

export async function uploadImage(imagePath: string): Promise<string | null> {
    try {
        const res = await cloudinary.uploader.upload(imagePath, {
            resource_type: 'image'
        })
        return res.url
    } catch (error) {
        throw new Error('Cannot upload image')
    } finally {
        try {
            await fs.unlink(imagePath)
        } catch(err) {
            console.log('Failed to delete file', err);
        }
    }
}


