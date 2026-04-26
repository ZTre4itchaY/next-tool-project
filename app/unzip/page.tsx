'use client'

import { useEffect, useState } from "react"

import JSZip from 'jszip';
import { saveAs } from 'file-saver';

type ImageItem = {
    file: File
    name: string
    url: string
    size: number
}

type CompressedItem = {
    blob: Blob
    url: string
    name: string
    size: number
    ratio: number
}

const formatFileSize = (size: number) => {
    if (size < 1024) {
        return `${size} B`
    }

    const kb = size / 1024
    if (kb < 1024) {
        return `${kb.toFixed(1)} KB`
    }

    return `${(kb / 1024).toFixed(2)} MB`
}

export default function Unzip(){

    const [imgList, setImgList] = useState<ImageItem[]>([])
    const [isCompressing, setIsCompressing] = useState(false)
    const [compList, setCompList] = useState<CompressedItem[]>([])
    const [compressScale, setCompressScale] = useState(60)

    useEffect(() => {
        return () => {
            imgList.forEach(({url}) => {
                URL.revokeObjectURL(url)
            })
        }
    }, [imgList])

    useEffect(() => {
        return () => {
            compList.forEach(({ url }) => {
                URL.revokeObjectURL(url)
            })
        }
    }, [compList])

    const changeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const imageFileList = Array.from(e.currentTarget.files ?? [])
            .filter((file) => file.type.startsWith("image"))
            .map((file) => ({
                file,
                name: file.name,
                size: file.size,
                url: URL.createObjectURL(file),
            }))

        setImgList(imageFileList)
        setCompList([])
    }

    const clearCurrentTask = () => {
        imgList.forEach(({ url }) => URL.revokeObjectURL(url))
        compList.forEach(({ url }) => URL.revokeObjectURL(url))
        setImgList([])
        setCompList([])
        setIsCompressing(false)
    }

    const changeCompressScale = (scale: number) => {
        setCompressScale(scale)
        compList.forEach(({ url }) => URL.revokeObjectURL(url))
        setCompList([])
    }

    const startCompress = () => {
        if (imgList.length === 0 || isCompressing) {
            return
        }

        const handleCompress = imgList.map((img) => compressSingleImage(img.file, compressScale / 100))

        setIsCompressing(true)

        Promise.all<CompressedItem>(handleCompress).then(result => {
            setCompList(result)
        }).catch(() => {
            setCompList([])
        }).finally(() => {
            setIsCompressing(false)
        })


    }

    const compressSingleImage = async(img: File, scale: number): Promise<CompressedItem> => {
        const { type, name } = img
        return new Promise<CompressedItem>((resolve, reject) => {
            const canvas = document.createElement('canvas')

            const image = new Image()

            image.onload = () => {
                const newW = Math.round(image.width * scale)
                const newH = Math.round(image.height * scale)
                const ctx = canvas.getContext("2d")
                if (!ctx) {
                    reject(new Error("Canvas context is unavailable"))
                    return
                }

                canvas.width = newW;
                canvas.height = newH;
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                ctx.drawImage(image, 0, 0, newW, newH);
                canvas.toBlob((blob) => {
                    if (!blob) {
                        reject(new Error("Failed to create compressed image"))
                        return
                    }

                    const compressResult = {
                        blob,
                        url: URL.createObjectURL(blob),
                        name,
                        size: blob.size,
                        ratio: img.size === 0 ? 0 : (1 - blob.size / img.size) * 100,
                    }
                    resolve(compressResult)
                }, type)
                URL.revokeObjectURL(imageUrl)
            }

            image.onerror = () => {
                reject(new Error(`Failed to load image: ${name}`))
            }

            const imageUrl = URL.createObjectURL(img)

            image.src = imageUrl

        })
    }

    const downloadBlob = (file: CompressedItem) => {
        const { url, name } = file
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    const downloadAll = async() => {
        if (compList.length === 0) {
            return
        }
        const zip = new JSZip()
        const folder = zip.folder('images');
        if (!folder) {
            return
        }
        compList.forEach((file) => {
            const { name, blob } = file
            folder.file(name, blob);
        })
        const content = await zip.generateAsync({ type: 'blob' });
        saveAs(content, 'compress.zip');
    }

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-b from-slate-950 via-blue-950 to-slate-950 px-4">
            <span className="shooting-star star-a" />
            <span className="shooting-star star-b" />
            <span className="shooting-star star-c" />
            <section className="w-full max-w-5xl rounded-2xl border border-cyan-300/25 bg-slate-900/75 p-8 text-center shadow-[0_20px_50px_rgba(2,6,23,0.8),inset_0_0_0_1px_rgba(34,211,238,0.1)] backdrop-blur">
                <p className="mb-2 text-sm tracking-wide text-blue-200">IMAGE TOOL</p>
                <h1 className="mb-4 text-2xl font-bold text-slate-100">图片压缩工具</h1>

                
                {imgList.length <= 0 && <div className="relative w-full rounded-xl border-2 border-dashed border-cyan-200/40 bg-slate-900/40 px-4 py-8 transition-colors hover:bg-slate-900/70">
                    <div className="mb-2 text-lg font-medium text-slate-100">请选择文件或者把文件拖拽到此处</div>
                    <div className="text-xs text-slate-300">支持单张或批量上传 (JPG, PNG, WEBP, BMP)</div>
                    <input onChange={changeFile} multiple accept="image/*" type="file" className="absolute left-0 top-0 h-full w-full cursor-pointer opacity-0" />
                </div>}
                
                {imgList.length > 0 && <div className="mt-6 rounded-xl border border-cyan-200/25 bg-slate-950/45 px-4 py-4 text-left">
                    <div className="mb-3 border-b border-slate-700 pb-2 text-sm font-medium text-slate-200">待处理图片 {imgList.length} 张</div>
                    <div className="mb-4 flex items-end gap-3">
                        <label className="flex flex-col gap-1 text-xs text-slate-300">
                            压缩倍率
                            <select
                                value={compressScale}
                                onChange={(e) => changeCompressScale(Number(e.target.value))}
                                className="h-9 min-w-28 rounded-lg border border-slate-600 bg-slate-800 px-2 text-sm text-slate-100 outline-none ring-cyan-300/40 transition focus:ring-2"
                            >
                                {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((value) => (
                                    <option key={value} value={value}>{value}%</option>
                                ))}
                            </select>
                        </label>
                        <button
                            type="button"
                            onClick={clearCurrentTask}
                            disabled={isCompressing}
                            className="inline-flex h-9 items-center justify-center rounded-lg border border-rose-300/50 px-3 text-xs font-medium text-rose-200 transition hover:bg-rose-300/10 disabled:cursor-not-allowed disabled:border-slate-600 disabled:text-slate-500"
                        >
                            清除本次任务
                        </button>
                    </div>
                    <div className="max-h-44 space-y-2 overflow-auto pr-1">
                        {
                            imgList.map((file) => (
                                <div className="flex items-center justify-between rounded-lg bg-slate-800/70 px-3 py-2 text-sm text-slate-200" key={file.name}>
                                    <span className="max-w-[70%] truncate">{file.name}</span>
                                    <span className="text-xs text-cyan-300">{formatFileSize(file.size)}</span>
                                </div>
                            ))
                        }
                    </div>
                    <button
                        type="button"
                        disabled={isCompressing}
                        onClick={startCompress}
                        className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-cyan-500 px-5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-300"
                    >
                        {isCompressing ? "压缩中..." : "开始压缩"}
                    </button>
                </div>}
                
                {compList.length > 0 && <div className="mt-6 rounded-xl border border-emerald-200/20 bg-slate-950/45 p-4 text-left">
                    <div className="mb-3 flex items-center justify-between border-b border-slate-700 pb-2">
                        <div className="text-sm font-semibold text-emerald-300">压缩结果</div>
                        <button
                            type="button"
                            onClick={downloadAll}
                            className="inline-flex h-9 items-center justify-center rounded-lg bg-emerald-500 px-4 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
                        >
                            下载全部
                        </button>
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {
                            imgList.map((img, index) => (
                                <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-3" key={img.name}>
                                    <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
                                        <span className="max-w-[65%] truncate">{img.name}</span>
                                        <span className={compList[index].ratio > 0 ? 'text-emerald-300' : 'text-red-600'}>{compList[index].ratio > 0 ? '减少' : '增加'} {Math.abs(compList[index].ratio).toFixed(1)}%</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="rounded-lg bg-slate-800/70 p-2">
                                            <div className="mb-1 text-xs text-slate-300">原图 · {formatFileSize(img.size)}</div>
                                            <img src={img.url} alt={img.name} className="h-36 w-full rounded-md object-cover" />
                                        </div>
                                        <div className="rounded-lg bg-slate-800/70 p-2">
                                            <div className="mb-1 text-xs text-slate-300">压缩后 · {formatFileSize(compList[index].size)}</div>
                                            <img src={compList[index].url} alt={`${img.name}-compressed`} className="h-36 w-full rounded-md object-cover" />
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => downloadBlob(compList[index])}
                                        className="mt-3 inline-flex h-9 items-center justify-center rounded-lg border border-cyan-300/50 px-4 text-xs font-medium text-cyan-200 transition hover:bg-cyan-300/10"
                                    >
                                        下载此图
                                    </button>
                                </div>
                            ))
                        }

                    </div>
                </div>}
                
            </section>
        </main>
    )
}