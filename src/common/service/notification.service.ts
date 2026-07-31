import { readFileSync } from 'node:fs';
import path from 'node:path';
// import admin from "firebase-admin"
import { App, cert, initializeApp } from 'firebase-admin/app';
import { getMessaging } from 'firebase-admin/messaging';
import { Injectable } from '@nestjs/common';

@Injectable()
export class notificationservice {
  //client will take methods from admin credentials
  // private _client: admin.app.App
  private _client: App;

  private _serviceAccount = JSON.parse(
    readFileSync(
      path.resolve(
        './social-media-2afa1-firebase-adminsdk-fbsvc-236278bdf9.json',
      ),
    ) as unknown as string,
  ); //json.parse to convert json into object

  constructor() {
    // this._client = admin.initializeApp({
    //     credential: admin.credential.cert(this._serviceAccount)
    // })
    this._client = initializeApp({
      credential: cert(this._serviceAccount),
    });
  } //i will recieve data credential so i fill a variable with it

  async sendnotification({
    token,
    data,
  }: {
    token: string;
    data: { title: string; body: string };
  }) {
    // await this._client.messaging().send({ token, data })
    await getMessaging(this._client).send({
      token,
      data,
    });
  }

  async sendnotifications({
    tokens,
    data,
  }: {
    tokens: string[];
    data: { title: string; body: string };
  }) {
    return await Promise.all(
      tokens.map((token) => {
        //  console.log({token,data});

        return this.sendnotification({ token, data });
      }),
    );
  }
}
