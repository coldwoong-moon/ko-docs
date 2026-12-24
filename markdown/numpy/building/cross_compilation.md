<!-- 원문: https://numpy.org/doc/stable/building/cross_compilation.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 크로스 컴파일

크로스 컴파일은 복잡한 주제이므로, 여기에는 (현재로서는) 도움이 되기를 바라는 몇 가지 힌트만 추가합니다. 2025년 5월 기준으로 Meson 크로스 파일을 사용한 크로스 컴파일과 `crossenv` 기반 크로스 컴파일이 모두 동작하는 것으로 알려져 있습니다. Conda-forge는 후자의 방법을 사용합니다. `crossenv` 없이 크로스 컴파일하려면 [meson-python](https://meson-python.readthedocs.io/en/latest/how-to-guides/meson-args.html)을 통해 `meson setup`에 빌드 옵션을 전달해야 합니다.

NumPy를 성공적으로 크로스 컴파일하는 것으로 알려진 모든 배포판은 `python -m build`(`pypa/build`)를 사용하고 있지만, `pip`를 사용하는 것도 가능할 것입니다. 다음은 해당 배포판의 NumPy “빌드 레시피”로 가는 링크입니다.

- [Void Linux](https://github.com/void-linux/void-packages/blob/master/srcpkgs/python3-numpy/template)
- [Nix](https://github.com/NixOS/nixpkgs/tree/master/pkgs/development/python-modules/numpy)
- [Conda-forge](https://github.com/conda-forge/numpy-feedstock/blob/main/recipe/build.sh)

성공적으로 크로스 컴파일하기 위해 Meson에 어떤 옵션을 전달해야 할 수 있는지 알아보려면 [크로스 컴파일에 관한 Meson 문서](https://mesonbuild.com/Cross-compilation.html)도 참고하세요.

생길 수 있는 문제 하나는 호스트 플랫폼의 `long double` 형식을 알아내기 위해 빌드 중에 컴파일된 실행 파일을 실행해야 한다는 것입니다. 호스트(크로스) Python을 실행하려면 `crossenv`나 QEMU가 필요하므로 이는 장애물이 될 수 있습니다. 이 문제를 피하려면 *크로스 파일*에 관련 디렉터리의 경로를 지정하세요.

```ini
[properties]
longdouble_format = 'IEEE_DOUBLE_LE'
```

NumPy를 크로스 컴파일하는 데 필요한 크로스 파일의 예는 [numpy#288861](https://github.com/numpy/numpy/issues/28861#issuecomment-2844257091)을 참고하세요. 이를 종합하여 그러한 크로스 파일로 크로스 빌드를 호출하면 다음과 같습니다.

```bash
$ python -m build --wheel -Csetup-args="--cross-file=aarch64-myos-cross-file.txt"
```

크로스 컴파일에 관한 더 자세한 내용과 현재 상태는 다음을 참고하세요.

- Python 크로스 컴파일의 현황: [pypackaging-native 주요 문제 페이지](https://pypackaging-native.github.io/key-issues/cross_compilation/)
- [“Cross compilation” 레이블이 붙은 NumPy 이슈 모음](https://github.com/numpy/numpy/issues?q=state%3Aclosed%20label%3A%2238%20-%20Cross%20compilation%22)
- SciPy 크로스 컴파일의 요구 사항과 문제를 추적하는 이슈: [scipy#14812](https://github.com/scipy/scipy/issues/14812)
