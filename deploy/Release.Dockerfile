# Transport only. Extract with docker cp. No Docker socket or merchant secrets.
FROM scratch
ARG TARGETARCH
COPY linux-${TARGETARCH}/ /opt/merchant/
CMD ["node", "/opt/merchant/scripts/install.cjs"]
