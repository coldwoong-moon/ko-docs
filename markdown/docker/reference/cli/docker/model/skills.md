<!-- 원문: https://docs.docker.com/reference/cli/docker/model/skills/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model skills

| 설명 | AI 코딩 어시스턴트용 Docker Model Runner 스킬 설치 |
| - | - |
| **사용법** | `docker model skills` |

## 설명

AI 코딩 어시스턴트용 Docker Model Runner 스킬을 설치합니다.

스킬은 AI 코딩 어시스턴트가 로컬 모델 추론에 Docker Model Runner를 효과적으로 사용하는 방법을 이해하도록 돕는 구성 파일입니다.

지원되는 대상:
--codex     ~/.codex/skills에 설치(OpenAI Codex CLI)
--claude    ~/.claude/skills에 설치(Claude Code)
--opencode  ~/.config/opencode/skills에 설치(OpenCode)
--dest      사용자 지정 디렉터리에 설치

예:
docker model skills --claude
docker model skills --codex --claude
docker model skills --dest /path/to/skills

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--claude` |  | Claude Code용 스킬 설치(~/.claude/skills) |
| `--codex` |  | OpenAI Codex CLI용 스킬 설치(~/.codex/skills) |
| `--dest` |  | 사용자 지정 디렉터리에 스킬 설치 |
| `-f, --force` |  | 확인하지 않고 기존 스킬 덮어쓰기 |
| `--opencode` |  | OpenCode용 스킬 설치(~/.config/opencode/skills) |
