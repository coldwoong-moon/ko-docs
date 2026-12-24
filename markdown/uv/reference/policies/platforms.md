<!-- 원문: https://docs.astral.sh/uv/reference/policies/platforms/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 플랫폼 지원

uv는 다음 플랫폼을 Tier 1로 지원합니다:

- macOS (Apple Silicon)
- macOS (x86_64)
- Linux (x86_64)
- Windows (x86_64)

uv는 Tier 1 플랫폼에서 지속적으로 빌드, 테스트, 개발됩니다. Rust 프로젝트에서 영감을 받은 것으로, Tier 1은
["작동이 보장됨"](https://doc.rust-lang.org/beta/rustc/platform-support.html#tier-1)으로 생각할 수 있습니다.

uv는 다음 플랫폼을 Tier 2로
지원합니다(["빌드가 보장됨"](https://doc.rust-lang.org/beta/rustc/platform-support.html#tier-2-with-host-tools)):

- Linux (PPC64LE)
- Linux (RISC-V64)
- Linux (aarch64)
- Linux (armv7)
- Linux (i686)
- Linux (s390x)
- Windows (arm64)

uv는 다음 플랫폼을 Tier 3으로
지원합니다(["최선의 노력"](https://doc.rust-lang.org/beta/rustc/platform-support.html#tier-3)):

- FreeBSD (x86_64)
- Windows (i686)

uv는 Tier 1과 Tier 2 플랫폼용으로 GitHub에서 공식 바이너리를, [PyPI](https://pypi.org/project/uv/)에서 미리 빌드된
wheel을 제공합니다.

Tier 2 플랫폼은 지속적으로 빌드되지만 uv 테스트 스위트는 실행되지 않으며, 실제 안정성은 다를 수 있습니다.

Tier 3 플랫폼은 빌드되거나 테스트되지 않을 수 있지만, uv는 버그를 수정하는 패치를 받아들입니다.

## Linux 버전

Linux에서 호환성은 libc 버전에 따라 결정됩니다.

uv는 glibc 기반 배포판과 musl 기반 배포판을 모두 게시합니다.

glibc 기반 Linux 배포판을 위해 uv는 [manylinux와 호환되는](https://peps.python.org/pep-0600/) wheel과 그에 대응하는
바이너리를 게시합니다. 이 아티팩트는 호스트 시스템에서 glibc를 사용할 수 있어야 합니다. manylinux wheel 태그에서 버전은
그 wheel이 지원하는 최소 glibc 버전을 나타냅니다. 예를 들어 `manylinux_2_17_x86_64`는 glibc 2.17 이상을 요구합니다.

uv의 공식 glibc 기반 wheel과 바이너리는 다음 타깃용으로 게시됩니다:

- `x86_64-unknown-linux-gnu` (`manylinux_2_17_x86_64`)
- `aarch64-unknown-linux-gnu` (`manylinux_2_28_aarch64`)
- `armv7-unknown-linux-gnueabihf` (`manylinux_2_17_armv7l`)
- `i686-unknown-linux-gnu` (`manylinux_2_17_i686`)
- `powerpc64le-unknown-linux-gnu` (`manylinux_2_17_ppc64le`)
- `riscv64gc-unknown-linux-gnu` (`manylinux_2_31_riscv64`)
- `s390x-unknown-linux-gnu` (`manylinux_2_17_s390x`)

uv는 다음 타깃용으로 musl 기반 wheel과 완전히 정적으로 링크된 바이너리도 게시합니다:

- `x86_64-unknown-linux-musl` (`musllinux_1_1_x86_64`)
- `aarch64-unknown-linux-musl` (`musllinux_1_1_aarch64`)
- `armv7-unknown-linux-musleabihf` (`musllinux_1_1_armv7l`)
- `i686-unknown-linux-musl` (`musllinux_1_1_i686`)
- `riscv64gc-unknown-linux-musl` (`musllinux_1_1_riscv64`)
- `arm-unknown-linux-musleabihf` (`linux_armv6l`)

이 wheel은 [musllinux와 호환되는](https://peps.python.org/pep-0656/) 태그로 게시됩니다. 하지만 포함된 `uv`
바이너리는 완전히 정적으로 링크되어 있으므로 호스트 시스템에 musl libc가 필요하지 않습니다.

공식 [Docker 이미지](../../guides/integration/docker.md)에는 amd64와 arm64용으로 이 완전히 정적으로 링크된 musl uv
바이너리가 포함되어 있습니다.

## Windows 버전

지원되는 최소 Windows 버전은
[Rust 자체의 Tier 1 지원](https://blog.rust-lang.org/2024/02/26/Windows-7.html)에 따라 Windows 10과 Windows
Server 2016입니다.

## macOS 버전

uv는 macOS 13 이상(Ventura)을 지원합니다.

uv는 macOS 12에서도 작동하는 것으로 알려져 있지만 `realpath` 실행 파일을 설치해야 합니다.
