<!-- 원문: https://docs.astral.sh/uv/reference/policies/rust/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# Rust 지원

uv를 컴파일하는 데 필요한 최소 지원 Rust 버전은 `Cargo.toml`의 `[workspace.package]` 섹션에 있는 `rust-version` 키에
나와 있습니다. 이 버전은 모든 릴리스(마이너 또는 패치)에서 변경될 수 있습니다. N이 최신 안정 버전일 때 N-2 Rust
버전보다 새로운 버전이 되는 일은 없습니다. 예를 들어 최신 안정 Rust 버전이 1.85이면 uv의 최소 지원 Rust 버전은 최대
1.83입니다.

이는 소스에서 uv를 빌드하는 사용자에게만 해당합니다. Python 패키지 인덱스에서 uv를 설치하면 보통 미리 빌드된 바이너리가
설치되므로 Rust 컴파일이 필요하지 않습니다.
