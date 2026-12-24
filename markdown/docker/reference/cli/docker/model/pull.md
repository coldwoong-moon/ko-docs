<!-- 원문: https://docs.docker.com/reference/cli/docker/model/pull/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model pull

| 설명 | Docker Hub 또는 HuggingFace에서 로컬 환경으로 모델 풀 |
| - | - |
| **사용법** | `docker model pull MODEL` |

## 설명

로컬 환경으로 모델을 풀합니다. 다운로드한 모델은 Docker Desktop Dashboard에도 표시됩니다.

## 예제

### Docker Hub에서 모델 풀하기

```console
docker model pull ai/smollm2
```

### HuggingFace에서 풀하기

[Hugging Face](https://huggingface.co/models?library=gguf)에서 GGUF 모델을 직접 풀할 수 있습니다.

**양자화에 대한 참고:** 태그를 지정하지 않으면 명령은 모델의 `Q4_K_M` 버전을 풀하려고 시도합니다. `Q4_K_M`이 없으면 HuggingFace의 모델 **Files** 보기에서 찾은 첫 번째 GGUF를 풀합니다. 양자화를 지정하려면 다음 예와 같이 태그로 제공합니다.
`docker model pull hf.co/bartowski/Llama-3.2-1B-Instruct-GGUF:Q4_K_S`

```console
docker model pull hf.co/bartowski/Llama-3.2-1B-Instruct-GGUF
```
