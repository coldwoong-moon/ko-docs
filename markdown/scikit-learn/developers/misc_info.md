<!-- 원문: https://scikit-learn.org/stable/developers/misc_info.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 기타 정보 / 문제 해결

여기에서는 [개발 환경 설정하기](development_setup.md#setup-development-environment)와 관련된 더 심화된 참고 사항과 문제 해결 팁을 볼 수 있습니다.

## OpenMP 참고 사항

macOS의 기본 C 컴파일러(Apple clang)는 혼란스럽게도 `/usr/bin/gcc`라는 별칭으로 되어 있지만 OpenMP를 직접 지원하지 않습니다.

참고

컴파일러가 OpenMP를 지원하지 않으면 OpenMP 기능이 비활성화된 채로 빌드됩니다. 이렇게 하면 일부 추정기가 스레드 기반 병렬 처리를 활용하지 못하고 순차 모드로 실행되므로 권장하지 않습니다.

`scikit-learn`이 OpenMP와 함께 올바르게 빌드되었는지 확인하려면 다음을 실행하고

```console
$ python -c "import sklearn; sklearn.show_versions()"
```

`Built with OpenMP: True`가 포함되어 있는지 확인하세요.

Mac에서 conda를 사용할 때는 다음 명령으로 사용자 정의 컴파일러가 conda-forge에서 올바르게 설치되었는지도 확인할 수 있습니다.

```console
$ conda list
```

여기에는 `compilers`와 `llvm-openmp`가 포함되어 있어야 합니다.

compilers 메타 패키지는 사용자 정의 환경 변수를 자동으로 설정합니다.

```console
$ echo $CC
$ echo $CXX
$ echo $CFLAGS
$ echo $CXXFLAGS
$ echo $LDFLAGS
```

이 변수는 `sklearn-dev` conda 환경의 파일과 폴더(특히 `bin/`, `include/`, `lib/` 하위 폴더)를 가리킵니다. 예를 들어 `LDFLAGS`에 `-L/path/to/conda/envs/sklearn-dev/lib`가 나타나야 합니다.

## Conda 참고 사항

새로 만든 conda 환경을 활성화하기 전에 새 프롬프트를 열어야 하는 경우가 있습니다.

Mac이나 Linux에서 의존성 충돌 오류 메시지가 나오면 `$HOME/.condarc` 파일의 사용자 정의 conda 설정을 주석 처리해 보세요. 특히 `channel_priority: strict` 지시어는 이 설정에서 문제를 일으키는 것으로 알려져 있습니다.

## 다른 Linux 배포판의 의존성 참고 사항

사용하는 아키텍처(예: **ARM**)에서 런타임 의존성의 미리 컴파일된 휠을 사용할 수 없다면 시스템 버전을 설치할 수 있습니다.

```console
$ sudo apt-get install cython3 python3-numpy python3-scipy
```

## Meson 참고 사항

[scikit-learn을 소스에서 빌드](development_setup.md#install-from-source)할 때 기존 scikit-learn 설치와 meson 빌드가 충돌을 일으킬 수 있습니다. [scikit-learn 저장소](https://github.com/scikit-learn/scikit-learn/)에서 제공하는 `Makefile`을 사용해 다음과 같이 충돌하는 빌드를 제거할 수 있습니다.

```console
$ make clean
```
