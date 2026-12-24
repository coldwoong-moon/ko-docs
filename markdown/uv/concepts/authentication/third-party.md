<!-- 원문: https://docs.astral.sh/uv/concepts/authentication/third-party/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 서드파티 서비스

## 다른 패키지 인덱스에 인증하기

널리 쓰이는 다른 Python 패키지 인덱스에 인증하는 방법은 전용 가이드를 참조하세요:

- [Azure Artifacts](../../guides/integration/azure.md)
- [Google Artifact Registry](../../guides/integration/google.md)
- [AWS CodeArtifact](../../guides/integration/aws.md)
- [JFrog Artifactory](../../guides/integration/jfrog.md)

## Hugging Face 지원

uv는 Hugging Face Hub의 자동 인증을 지원합니다. 구체적으로 `HF_TOKEN` 환경 변수가 설정되어 있으면 uv는 이를
`huggingface.co`에 대한 요청에 전달합니다.

이는 Hugging Face Datasets의 비공개 스크립트에 접근할 때 특히 유용합니다. 예를 들어 다음 명령을 실행하여 비공개
데이터셋의 `main.py` 스크립트를 실행할 수 있습니다:

```console
$ HF_TOKEN=hf_... uv run https://huggingface.co/datasets/<user>/<name>/resolve/<branch>/main.py
```

`UV_NO_HF_TOKEN=1` 환경 변수를 설정하여 자동 Hugging Face 인증을 비활성화할 수 있습니다.
