<!-- 원문: https://docs.astral.sh/ruff/editors/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# 편집기 통합

Ruff는 다양한 편집기 및 IDE와 통합하여 매끄러운 개발 경험을 제공할 수 있습니다. 이 섹션에서는
[편집기에서 Ruff를 설정하는 방법](setup.md)과 [원하는 대로 구성하는 방법](settings.md)을 안내합니다.

## 언어 서버 프로토콜

편집기 통합은 주로 [언어 서버 프로토콜(Language Server Protocol)](https://microsoft.github.io/language-server-protocol/)을
구현하는 Ruff 언어 서버로 작동합니다. 이 서버는 Rust로 작성되었으며 `ruff` CLI의 일부로 `ruff server`를 통해 사용할 수 있습니다.
Ruff에 직접 내장된 단일 공통 백엔드이며, 이전 언어 서버인 [`ruff-lsp`](https://github.com/astral-sh/ruff-lsp)를 직접 대체합니다.
`ruff server`에 대한 자세한 내용은 [`v0.4.5` 블로그 게시물](https://astral.sh/blog/ruff-v0.4.5)에서 읽을 수 있습니다.

이 서버는 Ruff 진단, 진단을 수정하는 코드 액션, Ruff의 내장 포매터를 사용한 형식 지정을 제공합니다. 탐색과 자동 완성 같은 기능에는
Ruff와 함께 [ty 언어 서버](https://docs.astral.sh/ty/features/language-server/)를 사용하는 것이 좋습니다.

Ruff 언어 서버는 Ruff [v0.4.5](https://astral.sh/blog/ruff-v0.4.5)에서 베타로 처음 제공되었고, Ruff
[v0.5.3](https://github.com/astral-sh/ruff/releases/tag/0.5.3)에서 안정화되었습니다.
