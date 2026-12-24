<!-- 원문: https://docs.langchain.com/langsmith/evaluate-with-attachments | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 멀티모달 콘텐츠로 평가 실행하기

멀티모달 콘텐츠로 LangSmith 평가를 실행할 때 파일 첨부가 있는 데이터셋 예제를 만들고 이를 프롬프트와 평가자에서 사용하는 방법을 알아봅니다.

LangSmith에서는 이미지, 오디오 파일, 문서 같은 파일 첨부가 있는 데이터셋 예제를 만들고, 멀티모달 콘텐츠로 평가를 실행할 때 프롬프트와 평가자에서 사용할 수 있습니다.

멀티모달 데이터를 base64로 인코딩해 예제에 포함할 수도 있지만 이 방식은 비효율적입니다. 인코딩된 데이터는 원래 바이너리 파일보다 더 많은 공간을 차지하므로 LangSmith와 주고받는 전송이 느려집니다. 대신 첨부를 사용하면 두 가지 주요 이점이 있습니다.

- 더 효율적인 바이너리 파일 전송으로 업로드와 다운로드 속도가 빨라집니다.
- LangSmith UI에서 여러 파일 유형을 더 잘 시각화합니다.

이 안내에서는 첨부가 있는 예제를 만들고, 그 첨부를 사용하는 멀티모달 프롬프트와 평가자를 구성하고, 멀티모달 콘텐츠로 평가를 실행하는 방법을 다룹니다. 시작하려면 [**UI**](#run-an-evaluation-with-multimodal-content) 또는 [**SDK**](#run-an-evaluation-with-multimodal-content) 탭을 선택하세요.

**선호하는 방법을 선택하세요.**

=== "UI"

    ## 1. 첨부가 있는 예제 만들기

    첨부가 있는 예제를 데이터셋에 추가하는 방법은 몇 가지가 있습니다.

    #### 기존 실행에서

    LangSmith 데이터셋에 실행을 추가할 때 원본 실행의 첨부를 대상 예제로 선택적으로 전파할 수 있습니다. 자세한 내용은 [애플리케이션에서 데이터셋 관리하기](manage-datasets-in-application.md#manually-from-an-agent-environment)를 참고하세요.

    ![첨부가 있는 트레이스를 데이터셋에 추가](../../langsmith/img/add-trace-with-attachments-to-dataset.png.webp)

    #### 처음부터

    LangSmith UI에서 첨부가 있는 예제를 직접 만들 수 있습니다. 데이터셋 UI의 `Examples` 탭에서 `+ Example` 버튼을 클릭합니다. 그런 다음 "Upload Files" 버튼을 사용해 첨부를 업로드합니다.

    ![첨부가 있는 예제 만들기](../../langsmith/img/create-example-with-attachments.png.webp)

    업로드하고 나면 LangSmith UI에서 첨부가 있는 예제를 볼 수 있습니다. 각 첨부는 쉽게 살펴볼 수 있도록 미리보기와 함께 렌더링됩니다. ![예제가 있는 첨부](../../langsmith/img/attachments-with-examples.png.webp)

    ## 2. 멀티모달 프롬프트 만들기

    LangSmith UI에서는 멀티모달 모델을 평가할 때 프롬프트에 첨부를 포함할 수 있습니다.

    먼저 멀티모달 콘텐츠를 추가하려는 메시지에서 파일 아이콘을 클릭합니다. 그런 다음 각 예제에 포함할 첨부에 대한 템플릿 변수를 추가합니다.

    - 특정 첨부를 포함하려면 `{{attachment.file_name}}`과 같은 제안된 변수 이름을 사용할 수 있습니다. 이렇게 하면 첨부 목록에서 `file_name`인 파일이 매핑되어 평가자에 전달됩니다.
    - 모든 첨부를 포함하려면 `{{attachments}}` 변수를 사용합니다.

    ![멀티모달 변수 추가](../../langsmith/img/adding-multimodal-variable.gif.webp)

    ## 3. 사용자 지정 평가자 정의하기

    데이터셋 예제의 멀티모달 콘텐츠를 사용하는 평가자를 만들 수 있습니다.

    !!! note

        평가자는 입력 모달리티와 구조화된 출력을 모두 지원하는 모델을 사용해야 합니다. 오디오 첨부의 경우 현재는 Gemini뿐입니다. 이미지와 PDF 첨부는 구조화된 출력을 반환하는, 비전 기능이 있는 모든 모델에서 동작합니다.

    데이터셋에 이미 첨부가 있는 예제가 있으므로(1단계에서 추가) 평가자에서 직접 참조할 수 있습니다. 방법은 다음과 같습니다.

    1. 데이터셋 페이지에서 **+ Evaluator**를 선택합니다.
    1. **Template variables** 편집기에서 포함할 첨부에 대한 변수를 추가합니다.

        - 특정 첨부를 포함하려면 `{{attachment.file_name}}`과 같은 제안된 변수 이름을 사용할 수 있습니다. 이렇게 하면 첨부 목록에서 `file_name`인 파일이 매핑되어 평가자에 전달됩니다.
        - 모든 첨부를 포함하려면 `{{attachments}}` 변수를 사용합니다.

        ![출력 변수로 오디오 첨부가 선택된 평가자 만들기 모달.](../../langsmith/img/evaluator-attach-file-light.png.webp)

    그러면 평가자가 모델 출력과 함께 이 첨부를 사용해 품질을 판정할 수 있습니다. 예를 들어 다음과 같은 평가자를 만들 수 있습니다.

    - 이미지 설명이 실제 이미지 내용과 일치하는지 확인합니다.
    - 전사가 오디오를 정확하게 반영하는지 검증합니다.
    - PDF에서 추출한 텍스트가 올바른지 검증합니다.

    첨부를 사용하지 않고 모델의 텍스트 출력을 평가하는 텍스트 전용 평가자를 만들 수도 있습니다.

    - OCR → 텍스트 교정: 비전 모델로 문서에서 텍스트를 추출한 다음 추출된 출력의 정확도를 평가합니다.
    - 음성-텍스트 변환 → 전사 품질: 음성 모델로 오디오를 텍스트로 전사한 다음 참조와 비교해 전사를 평가합니다.

    !!! tip

        트레이스의 입력이나 출력에 base64로 인코딩된 멀티모달 콘텐츠가 들어 있다면(예: [멀티모달 트레이스 기록하기](log-multimodal-traces.md) 안내를 따른 경우) 평가에 첨부가 필요하지 않습니다. 평가자 프롬프트에서 `{{input}}`이나 `{{output}}` 같은 표준 변수 매핑을 사용하면 base64 콘텐츠가 시각화와 평가를 위해 LLM 평가자에 올바르게 전달됩니다.

    사용자 지정 평가자 정의에 대한 자세한 내용은 [LLM as Judge](llm-as-judge.md) 안내를 참고하세요.

    ## 4. 첨부가 있는 예제 업데이트하기

    !!! note

        UI에서 첨부의 크기는 20MB로 제한됩니다.

    UI에서 예제를 편집할 때 다음 작업을 할 수 있습니다.

    * 새 첨부 업로드
    * 첨부 이름 변경 및 삭제
    * 빠른 재설정 버튼으로 첨부를 이전 상태로 되돌리기

    제출을 클릭하기 전까지 변경 사항은 저장되지 않습니다.

    ![첨부 편집](../../langsmith/img/attachment-editing.gif.webp)

=== "SDK"

    ## 1. 첨부가 있는 예제 만들기

    SDK로 첨부가 있는 예제를 업로드하려면 Python 메서드 [create_examples](https://reference.langchain.com/python/langsmith/client/Client/create_examples) / [update_examples](https://reference.langchain.com/python/langsmith/client/Client/update_examples) 또는 TypeScript 메서드 [uploadExamplesMultipart](https://reference.langchain.com/javascript/langsmith/client/Client/uploadExamplesMultipart) / [updateExamplesMultipart](https://reference.langchain.com/javascript/langsmith/client/Client/updateExamplesMultipart)를 사용합니다.

    #### Python

    `langsmith>=0.3.13`이 필요합니다.

    ```python
    import requests
    from langsmith import uuid7
    from pathlib import Path
    from langsmith import Client

    # Publicly available test files
    pdf_url = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
    wav_url = "https://openaiassets.blob.core.windows.net/$web/API/docs/audio/alloy.wav"
    img_url = "https://www.w3.org/Graphics/PNG/nurbcup2si.png"

    # Fetch the files as bytes
    pdf_bytes = requests.get(pdf_url).content
    wav_bytes = requests.get(wav_url).content
    img_bytes = requests.get(img_url).content

    # Create the dataset
    ls_client = Client()
    dataset_name = "attachment-test-dataset"
    dataset = ls_client.create_dataset(
      dataset_name=dataset_name,
      description="Test dataset for evals with publicly available attachments",
    )

    inputs = {
      "audio_question": "What is in this audio clip?",
      "image_question": "What is in this image?",
    }

    outputs = {
      "audio_answer": "The sun rises in the east and sets in the west. This simple fact has been observed by humans for thousands of years.",
      "image_answer": "A mug with a blanket over it.",
    }

    # Define an example with attachments
    example_id = uuid7()
    example = {
      "id": example_id,
      "inputs": inputs,
      "outputs": outputs,
      "attachments": {
          "my_pdf": {"mime_type": "application/pdf", "data": pdf_bytes},
          "my_wav": {"mime_type": "audio/wav", "data": wav_bytes},
          "my_img": {"mime_type": "image/png", "data": img_bytes},
          # Example of an attachment specified via a local file path:
          # "my_local_img": {"mime_type": "image/png", "data": Path(__file__).parent / "my_local_img.png"},
      },
    }

    # Create the example
    ls_client.create_examples(
      dataset_id=dataset.id,
      examples=[example],
      # Uncomment this flag if you'd like to upload attachments from local files:
      # dangerously_allow_filesystem=True
    )
    ```

    #### TypeScript

    버전 0.2.13 이상이 필요합니다.

    `uploadExamplesMultipart` 메서드를 사용해 첨부가 있는 예제를 업로드할 수 있습니다.

    이 메서드는 현재 첨부를 지원하지 않는 표준 `createExamples` 메서드와 다르다는 점에 유의하세요. 각 첨부의 데이터 타입은 `Uint8Array` 또는 `ArrayBuffer`여야 합니다.

    * `Uint8Array`: 바이너리 데이터를 직접 다룰 때 유용합니다.
    * `ArrayBuffer`: 고정 길이 바이너리 데이터를 나타내며, 필요에 따라 `Uint8Array`로 변환할 수 있습니다.

    모든 런타임 환경에서 로컬 파일 접근이 지원되는 것은 아니므로, TypeScript SDK에는 파일 경로를 직접 전달할 수 없다는 점에 유의하세요.

    ```typescript
    import { Client } from "langsmith";
    import { uuid7 } from "langsmith";

    // Publicly available test files
    const pdfUrl = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";
    const wavUrl = "https://openaiassets.blob.core.windows.net/$web/API/docs/audio/alloy.wav";
    const pngUrl = "https://www.w3.org/Graphics/PNG/nurbcup2si.png";

    // Helper function to fetch file as ArrayBuffer
    async function fetchArrayBuffer(url: string): Promise<ArrayBuffer> {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
      }
      return response.arrayBuffer();
    }

    // Fetch files as ArrayBuffer
    const pdfArrayBuffer = await fetchArrayBuffer(pdfUrl);
    const wavArrayBuffer = await fetchArrayBuffer(wavUrl);
    const pngArrayBuffer = await fetchArrayBuffer(pngUrl);

    // Create the LangSmith client (Ensure LANGSMITH_API_KEY is set in env)
    const langsmithClient = new Client();

    // Create a unique dataset name
    const datasetName = "attachment-test-dataset:" + uuid7().substring(0, 8);

    // Create the dataset
    const dataset = await langsmithClient.createDataset(datasetName, {
      description: "Test dataset for evals with publicly available attachments",
    });

    // Define the example with attachments
    const exampleId = uuid7();
    const example = {
      id: exampleId,
      inputs: {
          audio_question: "What is in this audio clip?",
          image_question: "What is in this image?",
      },
      outputs: {
          audio_answer: "The sun rises in the east and sets in the west. This simple fact has been observed by humans for thousands of years.",
          image_answer: "A mug with a blanket over it.",
      },
      attachments: {
        my_pdf: {
          mimeType: "application/pdf",
          data: pdfArrayBuffer
        },
        my_wav: {
          mimeType: "audio/wav",
          data: wavArrayBuffer
        },
        my_img: {
          mimeType: "image/png",
          data: pngArrayBuffer
        },
      },
    };

    // Upload the example with attachments to the dataset
    await langsmithClient.uploadExamplesMultipart(dataset.id, [example]);
    ```

    !!! info

        첨부는 바이트로 전달하는 것 외에 로컬 파일 경로로도 지정할 수 있습니다. 이렇게 하려면 첨부의 `data` 값에 경로를 전달하고 인수 `dangerously_allow_filesystem=True`를 지정합니다.

        ```python
        client.create_examples(..., dangerously_allow_filesystem=True)
        ```

    ## 2. 평가 실행하기

    ### 대상 함수 정의하기

    이제 첨부가 있는 예제를 포함한 데이터셋이 있으므로, 이 예제들에 대해 실행할 대상 함수를 정의할 수 있습니다. 다음 예제는 OpenAI의 GPT-4o 모델을 사용해 이미지와 오디오 클립에 관한 질문에 답합니다.

    #### Python

    예제와 연관된 첨부를 사용하려면 평가하는 대상 함수에 두 개의 위치 인수가 있어야 합니다. 첫 번째는 이름이 `inputs`여야 하고 두 번째는 `attachments`여야 합니다.

    * `inputs` 인수는 첨부를 제외한 예제의 입력 데이터가 담긴 딕셔너리입니다.
    * `attachments` 인수는 첨부 이름을 사전 서명된 url, mime_type, 파일의 바이트 콘텐츠를 읽는 리더가 담긴 딕셔너리에 매핑하는 딕셔너리입니다. 파일 내용을 가져올 때 사전 서명된 url과 리더 중 어느 것이든 사용할 수 있습니다. attachments 딕셔너리의 각 값은 다음 구조의 딕셔너리입니다.

    ```python
    {
        "presigned_url": str,
        "mime_type": str,
        "reader": BinaryIO
    }
    ```

    ```python
    from langsmith.wrappers import wrap_openai
    import base64
    from openai import OpenAI

    client = wrap_openai(OpenAI())

    # Define target function that uses attachments
    def file_qa(inputs, attachments):
        # Read the audio bytes from the reader and encode them in base64
        audio_reader = attachments["my_wav"]["reader"]
        audio_b64 = base64.b64encode(audio_reader.read()).decode('utf-8')

        audio_completion = client.chat.completions.create(
            model="gpt-4o-audio-preview",
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": inputs["audio_question"]
                        },
                        {
                            "type": "input_audio",
                            "input_audio": {
                                "data": audio_b64,
                                "format": "wav"
                            }
                        }
                    ]
                }
            ]
        )

        # Most models support taking in an image URL directly in addition to base64 encoded images
        # You can pipe the image pre-signed URL directly to the model
        image_url = attachments["my_img"]["presigned_url"]
        image_completion = client.chat.completions.create(
            model="gpt-5.4-mini",
            messages=[
              {
                "role": "user",
                "content": [
                  {"type": "text", "text": inputs["image_question"]},
                  {
                    "type": "image_url",
                    "image_url": {
                      "url": image_url,
                    },
                  },
                ],
              }
            ],
        )

        return {
            "audio_answer": audio_completion.choices[0].message.content,
            "image_answer": image_completion.choices[0].message.content,
        }
    ```

    #### TypeScript

    TypeScript SDK에서는 `includeAttachments`가 `true`로 설정된 경우 `config` 인수를 사용해 첨부를 대상 함수에 전달합니다.

    `config`에는 첨부 이름을 다음 형식의 객체에 매핑하는 객체인 `attachments`가 들어 있습니다.

    ```typescript
    {
      presigned_url: string,
      mime_type: string,
    }
    ```

    ```typescript
    import OpenAI from "openai";
    import { wrapOpenAI } from "langsmith/wrappers";

    const client: any = wrapOpenAI(new OpenAI());

    async function fileQA(inputs: Record<string, any>, config?: Record<string, any>) {
      const presignedUrl = config?.attachments?.["my_wav"]?.presigned_url;
      if (!presignedUrl) {
        throw new Error("No presigned URL provided for audio.");
      }

      const response = await fetch(presignedUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch audio: ${response.statusText}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const audioB64 = Buffer.from(uint8Array).toString("base64");

      const audioCompletion = await client.chat.completions.create({
        model: "gpt-4o-audio-preview",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: inputs["audio_question"] },
              {
                type: "input_audio",
                input_audio: {
                  data: audioB64,
                  format: "wav",
                },
              },
            ],
          },
        ],
      });

      const imageUrl = config?.attachments?.["my_img"]?.presigned_url
      const imageCompletion = await client.chat.completions.create({
        model: "gpt-5.4-mini",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: inputs["image_question"] },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl,
                },
              },
            ],
          },
        ],
      });

      return {
        audio_answer: audioCompletion.choices[0].message.content,
        image_answer: imageCompletion.choices[0].message.content,
      };
    }
    ```

    ### 사용자 지정 평가자 정의하기

    !!! note

        이 첨부 입력과 출력을 참조하는 멀티모달 평가자를 UI에서 정의할 수도 있습니다. UI 기반 평가자는 SDK에서 호출한 실험을 포함해 모든 실험에서 자동으로 실행됩니다. 방법은 [**UI**](#run-an-evaluation-with-multimodal-content) 탭을 참고하세요.

    평가자가 첨부를 받아야 하는지 결정하는 데에는 위와 정확히 같은 규칙이 적용됩니다.

    아래 평가자는 LLM을 사용해 추론과 답변이 일관되는지 판정합니다. LLM 기반 평가자를 정의하는 방법에 대한 자세한 내용은 [LLM-as-a-judge 평가자를 정의하는 방법](llm-as-judge.md)을 참고하세요.

    === "Python"

        ```python
        # Assumes you've installed pydantic
        from pydantic import BaseModel

        def valid_image_description(outputs: dict, attachments: dict) -> bool:
          """Use an LLM to judge if the image description and images are consistent."""
          instructions = """
          Does the description of the following image make sense?
          Please carefully review the image and the description to determine if the description is valid.
          """

          class Response(BaseModel):
              description_is_valid: bool

          image_url = attachments["my_img"]["presigned_url"]
          response = client.beta.chat.completions.parse(
              model="gpt-6.1-sol",
              messages=[
                  {
                      "role": "system",
                      "content": instructions
                  },
                  {
                      "role": "user",
                      "content": [
                          {"type": "image_url", "image_url": {"url": image_url}},
                          {"type": "text", "text": outputs["image_answer"]}
                      ]
                  }
              ],
              response_format=Response
          )
          return response.choices[0].message.parsed.description_is_valid

        ls_client.evaluate(
          file_qa,
          data=dataset_name,
          evaluators=[valid_image_description],
        )
        ```

    ## 3. 첨부가 있는 예제 업데이트하기

    위 코드에서는 첨부가 있는 예제를 데이터셋에 추가하는 방법을 보여 주었습니다. SDK를 사용해 같은 예제를 업데이트할 수도 있습니다.

    기존 예제와 마찬가지로, 첨부로 업데이트하면 데이터셋의 버전이 관리됩니다. 따라서 데이터셋 버전 이력으로 이동해 각 예제의 변경 사항을 볼 수 있습니다. 자세한 내용은 [UI에서 데이터셋 만들고 관리하기](manage-datasets-in-application.md)를 참고하세요.

    첨부가 있는 예제를 업데이트할 때는 다음과 같은 몇 가지 방법으로 첨부를 업데이트할 수 있습니다.

    * 새 첨부 전달하기
    * 기존 첨부의 이름 변경하기
    * 기존 첨부 삭제하기

    다음 사항에 유의하세요.

    * 명시적으로 이름을 바꾸거나 유지하지 않은 기존 첨부는 **삭제됩니다**.
    * 존재하지 않는 첨부 이름을 `retain`이나 `rename`에 전달하면 오류가 발생합니다.
    * 같은 첨부 이름이 `attachments`와 `attachment_operations` 필드에 모두 나타나면 새 첨부가 기존 첨부보다 우선합니다.

    === "Python"

        ```python
        example_update = {
          "id": example_id,
          "attachments": {
              # These are net new attachments
              "my_new_file": ("text/plain", b"foo bar"),
          },
          "inputs": inputs,
          "outputs": outputs,
          # Any attachments not in rename/retain will be deleted.
          # In this case, that would be "my_img" if we uploaded it.
          "attachments_operations": {
              # Retained attachments will stay exactly the same
              "retain": ["my_pdf"],
              # Renaming attachments preserves the original data
              "rename": {
                  "my_wav": "my_new_wav",
              }
          },
        }

        ls_client.update_examples(dataset_id=dataset.id, updates=[example_update])
        ```
