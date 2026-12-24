<!-- 원문: https://docs.docker.com/sandboxes-cli/agents/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 지원되는 에이전트

코딩 에이전트의 [모델 소스](../../sandboxes/models.md)를 선택한 다음 해당 에이전트의 가이드에 따라 설정하고 사용하세요. Docker Sandboxes는 로컬 샌드박스에서 다음 워크로드를 지원합니다.

- [Antigravity](antigravity.md)
- [Claude Code](claude-code.md)
- [Codex](codex.md)
- [Copilot](copilot.md)
- [Cursor](cursor.md)
- [Devin](devin.md)
- [Docker Agent](docker-agent.md)
- [Droid](droid.md)
- [Kiro](kiro.md)
- [OpenCode](opencode.md)
- [Shell](shell.md): 수동 설정이나 테스트를 위한 에이전트 없는 샌드박스

## 포함된 항목

기본 제공 샌드박스는 Debian 13 Docker Hardened Images를 사용하며 sudo 접근 권한이 있는 비 root 사용자 `agent`로 실행됩니다. 다음이 포함됩니다.

- Git과 GitHub CLI(`gh`)
- Docker Engine, Docker CLI, Compose, Buildx
- curl, jq, ripgrep, make, SSH를 포함한 일반적인 명령줄 도구

언어 런타임과 패키지 관리자는 워크로드마다 다릅니다. 일부 워크로드에는 Python, pip, uv도 포함됩니다. 전체 패키지 목록과 이미지 구성은 공개 [DHI 카탈로그](https://github.com/docker-hardened-images/catalog/tree/main/image)에 있는 각 이미지의 정의를 참고하세요.

프로젝트에 필요한 도구는 [믹스인](../use-kits.md#add-mixins)으로 추가하거나 샌드박스 안에 설치하세요.

도구를 미리 설치하거나 에이전트의 환경을 사용자 지정하려면 [사용자 지정](../../sandboxes/kits/index.md)을 참고하세요.
