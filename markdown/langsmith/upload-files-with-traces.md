<!-- 원문: https://docs.langchain.com/langsmith/upload-files-with-traces | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스와 함께 파일 업로드하기

[`@traceable` 데코레이터나 `traceable` 래퍼](annotate-code.md#use-traceable-traceable)로 추적할 때 LangSmith는 트레이스와 함께 바이너리 파일(이미지, 오디오, 동영상, PDF, CSV 등)을 업로드하는 기능을 지원합니다. 멀티모달 입력이나 출력을 사용하는 LLM 파이프라인에서 특히 유용합니다.

[Python](#python) SDK와 [TypeScript](#typescript) SDK 모두에서 각 파일의 MIME 타입과 바이너리 내용을 지정해 트레이스에 첨부 파일을 추가할 수 있습니다. 이 페이지에서는 Python의 `Attachment` 타입과 TypeScript의 `Uint8Array` / `ArrayBuffer`를 사용해 첨부 파일을 정의하고 추적하는 방법을 설명합니다.

## Python

[Python SDK](https://docs.langchain.com/langsmith/smith-python-sdk)에서는 `Attachment` 타입을 사용해 트레이스에 파일을 추가할 수 있습니다. 각 `Attachment`에는 다음이 필요합니다.

- `mime_type` (str): 파일의 MIME 타입(예: `"image/png"`).
- `data` (bytes | Path): 파일의 바이너리 내용 또는 파일 경로.

편의상 `(mime_type, data)` 형태의 튜플로 첨부 파일을 정의할 수도 있습니다.

파일 데이터를 제공하는 방법은 두 가지입니다.

- 바이트를 직접 읽어 전달합니다(모든 환경에서 동작).
- `Path` 객체를 전달하고 `@traceable` 데코레이터에 `dangerously_allow_filesystem=True`를 설정해 SDK가 파일을 읽게 합니다.

    !!! note

        `dangerously_allow_filesystem` 플래그는 사용자가 제어하는 입력이 파일 경로에 영향을 줄 수 있는 서버 및 멀티테넌트 환경을 위한 안전장치입니다. 신뢰할 수 있는 환경(로컬 스크립트나 파일 경로를 직접 관리하는 통제된 파이프라인)에서는 활성화해도 안전합니다.

함수에 `@traceable` 데코레이터를 적용하고 `Attachment` 인스턴스를 인수로 포함합니다. 다음 예제는 두 방법을 모두 보여 줍니다. 하나는 파일 바이트를 직접 읽어 `Attachment`에 넣는 방법이고, 다른 하나는 `dangerously_allow_filesystem=True`와 함께 `Path` 객체를 전달하는 방법입니다.

```python title="Python"
from langsmith import traceable
from langsmith.schemas import Attachment
from pathlib import Path
import os

# Must set dangerously_allow_filesystem to True if you want to use file paths
@traceable(dangerously_allow_filesystem=True)
def trace_with_attachments(
    val: int,
    text: str,
    image: Attachment,
    audio: Attachment,
    video: Attachment,
    pdf: Attachment,
    csv: Attachment,
):
    return f"Processed: {val}, {text}, {len(image.data)}, {len(audio.data)}, {len(video.data)}, {len(pdf.data), {len(csv.data)}}"

# Helper function to load files as bytes
def load_file(file_path: str) -> bytes:
    with open(file_path, "rb") as f:
        return f.read()

# Load files and create attachments
image_data = load_file("my_image.png")
audio_data = load_file("my_mp3.mp3")
video_data = load_file("my_video.mp4")
pdf_data = load_file("my_document.pdf")

image_attachment = Attachment(mime_type="image/png", data=image_data)
audio_attachment = Attachment(mime_type="audio/mpeg", data=audio_data)
video_attachment = Attachment(mime_type="video/mp4", data=video_data)
pdf_attachment = ("application/pdf", pdf_data) # Can just define as tuple of (mime_type, data)
csv_attachment = Attachment(mime_type="text/csv", data=Path(os.getcwd()) / "my_csv.csv")

# Define other parameters
val = 42
text = "Hello, world!"

# Call the function with traced attachments
result = trace_with_attachments(
    val=val,
    text=text,
    image=image_attachment,
    audio=audio_attachment,
    video=video_attachment,
    pdf=pdf_attachment,
    csv=csv_attachment,
)
```

## TypeScript

[TypeScript SDK](https://docs.langchain.com/langsmith/smith-js-ts-sdk)에서는 데이터 타입으로 `Uint8Array`나 `ArrayBuffer`를 사용해 트레이스에 첨부 파일을 추가할 수 있습니다. 각 첨부 파일의 MIME 타입은 `extractAttachments` 안에서 지정합니다.

- `Uint8Array`: 바이너리 데이터를 직접 다룰 때 유용합니다.
- `ArrayBuffer`: 고정 길이 바이너리 데이터를 나타내며, 필요에 따라 `Uint8Array`로 변환할 수 있습니다.

TypeScript SDK에서 `extractAttachments` 함수는 `traceable` 설정의 선택적 매개변수입니다. traceable로 감싼 함수가 호출되면 입력에서 바이너리 데이터(예: 이미지, 오디오 파일)를 추출하고 MIME 타입을 지정해 다른 트레이스 데이터와 함께 기록합니다.

!!! note

    모든 런타임 환경에서 로컬 파일 접근이 지원되는 것은 아니므로 TypeScript SDK에는 파일 경로를 직접 전달할 수 없습니다.

함수를 `traceable`로 감싸고 `extractAttachments` 옵션에 첨부 파일을 포함합니다. 시그니처는 다음과 같습니다.

```typescript title="TypeScript"
type AttachmentData = Uint8Array | ArrayBuffer;
type Attachments = Record<string, [string, AttachmentData]>;

extractAttachments?: (
    ...args: Parameters<Func>
) => [Attachments | undefined, KVMap];
```

다음 예제는 전체 구현을 보여 줍니다.

```typescript title="TypeScript"
import { traceable } from "langsmith/traceable";

const traceableWithAttachments = traceable(
    (
        val: number,
        text: string,
        attachment: Uint8Array,
        attachment2: ArrayBuffer,
        attachment3: Uint8Array,
        attachment4: ArrayBuffer,
        attachment5: Uint8Array,
    ) =>
        `Processed: ${val}, ${text}, ${attachment.length}, ${attachment2.byteLength}, ${attachment3.length}, ${attachment4.byteLength}, ${attachment5.byteLength}`,
    {
        name: "traceWithAttachments",
        extractAttachments: (
            val: number,
            text: string,
            attachment: Uint8Array,
            attachment2: ArrayBuffer,
            attachment3: Uint8Array,
            attachment4: ArrayBuffer,
            attachment5: Uint8Array,
        ) => [
            {
                "image inputs": ["image/png", attachment],
                "mp3 inputs": ["audio/mpeg", new Uint8Array(attachment2)],
                "video inputs": ["video/mp4", attachment3],
                "pdf inputs": ["application/pdf", new Uint8Array(attachment4)],
                "csv inputs": ["text/csv", new Uint8Array(attachment5)],
            },
            { val, text },
        ],
    }
);

const fs = Deno // or Node.js fs module
const image = await fs.readFile("my_image.png"); // Uint8Array
const mp3Buffer = await fs.readFile("my_mp3.mp3");
const mp3ArrayBuffer = mp3Buffer.buffer; // Convert to ArrayBuffer
const video = await fs.readFile("my_video.mp4"); // Uint8Array
const pdfBuffer = await fs.readFile("my_document.pdf");
const pdfArrayBuffer = pdfBuffer.buffer; // Convert to ArrayBuffer
const csv = await fs.readFile("test-vals.csv"); // Uint8Array

// Define example parameters
const val = 42;
const text = "Hello, world!";

// Call traceableWithAttachments with the files
const result = await traceableWithAttachments(
    val, text, image, mp3ArrayBuffer, video, pdfArrayBuffer, csv
);
```

## 관련 문서

- [데이터셋 관리하기](manage-datasets.md)
- [LLM-as-a-judge 온라인 평가자 설정하기](online-evaluations-llm-as-judge.md)
