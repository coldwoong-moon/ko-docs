<!-- 원문: https://numpy.org/doc/stable/building/compilers_and_options.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 컴파일러 선택과 빌드 사용자 정의

## 특정 컴파일러 선택하기

Meson은 특정 C, C++ 및 Fortran 컴파일러를 선택하기 위한 표준 환경 변수 `CC`, `CXX`, `FC`를 지원합니다. 이 환경 변수들은 [Meson 문서의 참조 표](https://mesonbuild.com/Reference-tables.html#compiler-and-linker-flag-environment-variables)에 설명되어 있습니다.

환경 변수는 구성 단계(즉 `meson setup`)에 영향을 주므로 클린 빌드에서만 적용된다는 점에 유의하세요. 증분 재빌드는 환경 변수의 변경에 반응하지 않으므로, `git clean -xdf`를 실행하고 전체 재빌드를 하거나 `meson setup --reconfigure`를 실행해야 합니다.

## 사용자 정의 컴파일러 또는 링커 플래그 추가하기

Meson은 설계상 `meson setup`에 전달되는 명령줄 옵션으로 빌드를 구성하는 것을 선호합니다. Meson은 많은 내장 옵션을 제공합니다.

- 디버그 빌드 활성화와 최적화 수준에 대해서는 “빌드 타입”에 관한 다음 절을 참고하세요.
- `-Werror`를 이식성 있게 활성화하려면 `-Dwerror=true`를 사용합니다.
- 경고 수준은 `-Dwarning_level=<val>`로 활성화하며, `<val>`은 `{0, 1, 2, 3, everything}` 중 하나입니다.
- Visual Studio 활성화(`-Dvsenv=true`)와 링크 타임 최적화를 사용한 빌드(`-Db_lto`)부터 기본 C++ 언어 수준(`-Dcpp_std='c++17'`)이나 링커 플래그(`-Dcpp_link_args='-Wl,-z,defs'`) 변경에 이르기까지 다른 내장 옵션도 많이 있습니다.

옵션에 대한 포괄적인 개요는 [Meson의 내장 옵션 문서 페이지](https://mesonbuild.com/Builtin-options.html)를 참고하세요.

Meson은 추가 플래그를 주입하기 위한 표준 환경 변수 `CFLAGS`, `CXXFLAGS`, `FFLAGS`, `LDFLAGS`도 지원합니다. 앞 절과 마찬가지로 이 환경 변수들은 클린 빌드에서만 반영되고 증분 빌드에서는 반영되지 않는다는 주의 사항이 있습니다.

## Meson에서 다른 빌드 타입 사용하기

Meson은 프로젝트를 구성할 때 여러 빌드 타입을 제공합니다. 빌드 타입에 사용할 수 있는 옵션은 [Meson 문서의 “core options” 절](https://mesonbuild.com/Builtin-options.html#core-options)에서 볼 수 있습니다.

처음부터 빌드한다고 가정하면(필요하면 `git clean -xdf`를 실행하세요), `debug` 빌드 타입을 사용하도록 다음과 같이 빌드를 구성할 수 있습니다:

```python
spin build -- -Dbuildtype=debug
```

이제 `spin` 인터페이스를 사용해 평소처럼 NumPy를 계속 빌드하고 설치하고 테스트할 수 있습니다:

```python
spin test -s linalg
```

이것이 동작하는 이유는 처음 구성한 뒤 Meson이 구성 옵션을 기억하기 때문입니다.

## 빌드 병렬성 제어하기

기본적으로 `ninja`는 `2*n_cpu + 2`개의 병렬 빌드 작업을 실행하며, 여기서 `n_cpu`는 물리적 CPU 코어 수입니다. 대다수의 경우 이는 문제가 없으며 최적에 가까운 빌드 시간을 냅니다. CPU 코어 수에 비해 RAM 용량이 작은 컴퓨터에서는 때때로 이로 인해 작업의 메모리가 부족해집니다. 그런 일이 생기면 작업마다 RAM이 최소 2 GB가 되도록 작업 수 `N`을 낮추세요. 예를 들어 6개의 작업을 실행하려면 다음과 같이 합니다:

```python
python -m pip install . -Ccompile-args="-j6"
```

또는:

```python
spin build -j6
```
