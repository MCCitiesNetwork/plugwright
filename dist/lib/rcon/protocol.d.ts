/**
 * Wire format for the Source RCON protocol (used unmodified by vanilla/Paper/Spigot):
 * a 4-byte little-endian length prefix, a 4-byte request id, a 4-byte packet type, the
 * payload as a null-terminated string, and one extra trailing null byte.
 */
export declare const PacketType: {
    readonly RESPONSE_VALUE: 0;
    readonly EXECCOMMAND: 2;
    readonly AUTH_RESPONSE: 2;
    readonly AUTH: 3;
};
export interface DecodedPacket {
    id: number;
    type: number;
    payload: string;
}
export declare function encodePacket(id: number, type: number, payload: string): Buffer;
/** Decodes one packet body — everything after the 4-byte length prefix a caller already
 *  stripped off while reassembling the stream. */
export declare function decodePacketBody(body: Buffer): DecodedPacket;
//# sourceMappingURL=protocol.d.ts.map