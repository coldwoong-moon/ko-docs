<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/community_integrations/llama_cpp | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# llama.cpp

[llama.cpp](https://github.com/ggml-org/llama.cpp)는 대규모 언어 모델을 로컬에 배포하기 위한 C/C++ 추론 엔진입니다. 가볍고 Python, CUDA 또는 그 밖의 무거운 서버 인프라가 필요하지 않습니다. llama.cpp는 [GGUF](https://huggingface.co/blog/ngxson/common-ai-model-formats#gguf) 파일 형식을 사용합니다. GGUF는 양자화된 모델 가중치와, 디바이스의 메모리 대역폭을 줄이는 메모리 매핑을 지원합니다.

!!! tip

    이미 GGUF 형식으로 제공되는 모델은 [Hub](https://huggingface.co/models?apps=llama.cpp&sort=trending)에서 찾아보세요.


[convert_hf_to_gguf.py](https://github.com/ggml-org/llama.cpp/blob/master/convert_hf_to_gguf.py) 스크립트로 모든 Transformers 모델을 GGUF 형식으로 변환하세요.

```bash
python3 convert_hf_to_gguf.py ./models/openai/gpt-oss-20b \
  --outfile gpt-oss-20b.gguf \
```

[llama-cli](https://github.com/ggml-org/llama.cpp/tree/master#llama-cli)로 명령줄에서 모델을 로컬에 배포하거나 [llama-server](https://github.com/ggml-org/llama.cpp/tree/master#llama-server)로 웹 UI를 시작하세요. 모델이 Hub의 것임을 나타내려면 `-hf` 플래그를 추가하세요.


=== "llama-cli"

    ```bash
    llama-cli -hf ggml-org/gpt-oss-20b-GGUF
    ```

=== "llama-server"

    ```bash
    llama-server -hf ggml-org/gpt-oss-20b-GGUF
    ```


## Transformers 통합

1. [`AutoConfig.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoConfig.from_pretrained)는 메타데이터를 추출하기 위해 모델의 `config.json` 파일을 불러옵니다.
2. [`AutoTokenizer.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoTokenizer.from_pretrained)는 어휘와 토크나이저 설정을 추출합니다.
3. 스크립트는 설정의 `architectures` 필드를 기반으로 내부 레지스트리에서 변환기 클래스를 선택합니다. 레지스트리는 Transformers 아키텍처 이름(예: [`LlamaForCausalLM`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama#transformers.LlamaForCausalLM))을 해당 변환기 클래스에 매핑합니다.
4. 변환기는 Transformers 텐서 이름(예: `model.layers.0.self_attn.q_proj.weight`)을 GGUF 텐서 이름에 매핑하고, 텐서를 변환하고, 어휘를 패키징합니다.
5. 출력은 모델 가중치, 토크나이저, 메타데이터가 담긴 단일 GGUF 파일입니다.

## 자료

- [llama.cpp](https://github.com/ggml-org/llama.cpp) 문서
- [Introduction to ggml](https://huggingface.co/blog/introduction-to-ggml) 블로그 게시물
