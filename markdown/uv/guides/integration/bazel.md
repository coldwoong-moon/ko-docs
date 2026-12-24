<!-- 원문: https://docs.astral.sh/uv/guides/integration/bazel/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# Bazel과 함께 uv 사용하기

uv를 사용하는 더 폭넓은 Bazel 워크플로는
[`rules_py` uv 가이드](https://github.com/aspect-build/rules_py#dependency-resolution-with-uv)나
[`rules_python` uv 가이드](https://rules-python.readthedocs.io/en/latest/pypi/lock.html#uv-pip-compile-bzlmod-only)를
참조하세요.

## 인증

Bazel 7 이상은 `--credential_helper` 옵션으로 자격 증명 도우미를 지원합니다. Bazel이 파일을 가져올 때 uv가 저장한
자격 증명을 사용하려면, 먼저 Bazel이 가져와야 하는 파일을 호스팅하는 서비스에 uv를 인증하세요:

```console
$ uv auth login https://packages.example.com
```

그런 다음 일치하는 호스트에 대해
[`uv auth helper`](../../concepts/authentication/cli.md#using-credentials-with-external-tools)를 호출하도록
Bazel을 구성하세요:

```text title=".bazelrc"
common --credential_helper=packages.example.com=%workspace%/bazel/uv-auth-helper
common --credential_helper=files.example.com=%workspace%/bazel/uv-auth-helper
```

호스트 패턴을 Bazel이 가져올 인덱스와 파일을 제공하는 호스트로 바꾸세요.

마지막으로 `.bazelrc`에서 참조하는 래퍼 스크립트를 추가하세요:

```bash title="bazel/uv-auth-helper"
#!/usr/bin/env bash
exec uv --preview-features auth-helper auth helper --protocol=bazel "$@"
```

스크립트는 실행 가능해야 합니다:

```console
$ chmod +x bazel/uv-auth-helper
```
